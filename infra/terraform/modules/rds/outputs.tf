output "address" {
  value = aws_db_instance.this.address
}

output "port" {
  value = aws_db_instance.this.port
}

output "db_name" {
  value = aws_db_instance.this.db_name
}

output "username" {
  value = aws_db_instance.this.username
}

output "password" {
  description = "Consumed by the secrets wiring; never surfaced as a root output."
  value       = random_password.this.result
  sensitive   = true
}

output "connection_url" {
  description = "SQLAlchemy URL for the application."
  value = format(
    "postgresql+psycopg://%s:%s@%s:%s/%s",
    aws_db_instance.this.username,
    random_password.this.result,
    aws_db_instance.this.address,
    aws_db_instance.this.port,
    aws_db_instance.this.db_name,
  )
  sensitive = true
}
