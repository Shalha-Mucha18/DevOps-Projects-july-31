output "arn" {
  value = aws_lb.this.arn
}

output "dns_name" {
  value = aws_lb.this.dns_name
}

output "zone_id" {
  description = "For a Route53 alias record."
  value       = aws_lb.this.zone_id
}

output "listener_arn" {
  description = "Services hang their routing rules off this."
  value       = aws_lb_listener.http.arn
}
