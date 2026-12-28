use rbot_core::{health, validate_assignments, validate_task, AgentAssignment, TaskEnvelope};
use serde::{Deserialize, Serialize};
use std::io::{self, BufRead, Write};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Request {
    id: String,
    command: String,
    task: Option<String>,
    assignments: Option<Vec<AgentAssignment>>,
}

#[derive(Debug, Serialize)]
struct Response<T: Serialize> {
    id: String,
    ok: bool,
    result: Option<T>,
    error: Option<String>,
}

fn respond<T: Serialize>(id: String, result: Result<T, String>) -> Response<T> {
    match result {
        Ok(value) => Response { id, ok: true, result: Some(value), error: None },
        Err(error) => Response { id, ok: false, result: None, error: Some(error) },
    }
}

fn handle(request: Request) -> serde_json::Value {
    let id = request.id;
    match request.command.as_str() {
        "health" => serde_json::to_value(respond(id, Ok(health()))).expect("health response serializes"),
        "validateTask" => {
            let result = request.task.as_deref().ok_or_else(|| "Missing task field.".to_string())
                .and_then(|task| validate_task(task).map(|_| task.trim().to_string()))
                .and_then(|task| {
                    let assignments = request.assignments.unwrap_or_default();
                    if !assignments.is_empty() {
                        validate_assignments(&assignments)?;
                    }
                    Ok(TaskEnvelope { task, assignments })
                });
            serde_json::to_value(respond(id, result)).expect("task response serializes")
        }
        _ => serde_json::to_value(respond::<String>(id, Err("Unsupported command.".to_string())))
            .expect("error response serializes"),
    }
}

fn main() {
    let stdin = io::stdin();
    let mut stdout = io::BufWriter::new(io::stdout().lock());

    for line in stdin.lock().lines() {
        let Ok(line) = line else { break };
        if line.trim().is_empty() { continue; }

        let response = match serde_json::from_str::<Request>(&line) {
            Ok(request) => handle(request),
            Err(error) => serde_json::json!({
                "id": null,
                "ok": false,
                "result": null,
                "error": format!("Invalid request JSON: {error}")
            }),
        };

        if writeln!(stdout, "{response}").is_err() || stdout.flush().is_err() {
            break;
        }
    }
}
