variable "repository_names" {
  description = "ECR repositories to create, keyed by their full name."
  type        = list(string)
}

variable "untagged_retention_days" {
  type    = number
  default = 7
}

variable "max_image_count" {
  type    = number
  default = 30
}
