use serde::{Deserialize, Serialize};
use std::collections::HashSet;

pub const MAX_TASK_CHARS: usize = 12_000;
pub const MAX_AGENTS_PER_TASK: usize = 6;
pub const MAX_CONCURRENCY: usize = 3;
pub const MAX_OBJECTIVE_CHARS: usize = 1_800;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct AgentAssignment {
    pub agent_id: String,
    pub objective: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct TaskEnvelope {
    pub task: String,
    pub assignments: Vec<AgentAssignment>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct CoreHealth {
    pub status: String,
    pub version: String,
    pub max_agents_per_task: usize,
    pub max_concurrency: usize,
}

pub fn health() -> CoreHealth {
    CoreHealth {
        status: "ready".to_string(),
        version: env!("CARGO_PKG_VERSION").to_string(),
        max_agents_per_task: MAX_AGENTS_PER_TASK,
        max_concurrency: MAX_CONCURRENCY,
    }
}

pub fn validate_task(task: &str) -> Result<(), String> {
    let trimmed = task.trim();
    if trimmed.is_empty() {
        return Err("Task input cannot be empty.".to_string());
    }
    if trimmed.chars().count() > MAX_TASK_CHARS {
        return Err(format!("Task input exceeds the {MAX_TASK_CHARS}-character limit."));
    }
    Ok(())
}

pub fn validate_assignments(assignments: &[AgentAssignment]) -> Result<(), String> {
    if assignments.is_empty() {
        return Err("At least one specialist assignment is required.".to_string());
    }
    if assignments.len() > MAX_AGENTS_PER_TASK {
        return Err(format!("A task can select at most {MAX_AGENTS_PER_TASK} agents."));
    }

    let mut seen = HashSet::new();
    for assignment in assignments {
        let id = assignment.agent_id.trim();
        if id.is_empty()
            || !id
                .bytes()
                .all(|byte| byte.is_ascii_lowercase() || byte.is_ascii_digit() || byte == b'-')
        {
            return Err(format!("Invalid agent identifier: {id}"));
        }
        if !seen.insert(id) {
            return Err(format!("Duplicate agent assignment: {id}"));
        }
        let objective = assignment.objective.trim();
        if objective.is_empty() {
            return Err(format!("Agent {id} has an empty objective."));
        }
        if objective.chars().count() > MAX_OBJECTIVE_CHARS {
            return Err(format!("Agent {id} objective exceeds the {MAX_OBJECTIVE_CHARS}-character limit."));
        }
    }
    Ok(())
}

pub fn assignment_batches(assignments: &[AgentAssignment]) -> Vec<Vec<AgentAssignment>> {
    assignments
        .chunks(MAX_CONCURRENCY)
        .map(|batch| batch.to_vec())
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn assignment(id: &str) -> AgentAssignment {
        AgentAssignment {
            agent_id: id.to_string(),
            objective: "Complete the assigned work".to_string(),
        }
    }

    #[test]
    fn rejects_empty_and_oversized_tasks() {
        assert!(validate_task("  ").is_err());
        assert!(validate_task(&"x".repeat(MAX_TASK_CHARS + 1)).is_err());
        assert!(validate_task("Inspect the repository").is_ok());
    }

    #[test]
    fn validates_unique_bounded_assignments() {
        assert!(validate_assignments(&[assignment("architect"), assignment("qa")]).is_ok());
        assert!(validate_assignments(&[assignment("qa"), assignment("qa")]).is_err());
        assert!(validate_assignments(&[]).is_err());
        assert!(validate_assignments(&(0..7).map(|i| assignment(&format!("agent-{i}"))).collect::<Vec<_>>()).is_err());
    }

    #[test]
    fn batches_assignments_with_a_limit_of_three() {
        let assignments = (0..7)
            .map(|i| assignment(&format!("agent-{i}")))
            .collect::<Vec<_>>();
        let batches = assignment_batches(&assignments);
        assert_eq!(batches.iter().map(Vec::len).collect::<Vec<_>>(), vec![3, 3, 1]);
    }
}
