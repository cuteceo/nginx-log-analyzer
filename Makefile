.PHONY: help install run test lint format clean docker-build docker-run example

# Default target
help:
	@echo "Nginx Log Analyzer - Makefile Commands"
	@echo ""
	@echo "Setup Commands:"
	@echo "  install     - Install Python dependencies"
	@echo "  clean       - Clean temporary files and caches"
	@echo ""
	@echo "Development Commands:"
	@echo "  run         - Run the analyzer with sample log file"
	@echo "  test        - Run pytest tests"
	@echo "  lint        - Run flake8 linting"
	@echo "  format      - Format code with black"
	@echo "  typecheck   - Run mypy type checking"
	@echo ""
	@echo "Docker Commands:"
	@echo "  docker-build - Build Docker image"
	@echo "  docker-run  - Run analyzer in Docker container"
	@echo ""
	@echo "Example:"
	@echo "  example     - Run with sample data and show usage"

# Install dependencies
install:
	pip install -r requirements.txt

# Run analyzer with sample data
run:
	python main.py tests/sample.log --output report.json

# Run tests
test:
	pytest tests/ -v --tb=short

# Lint code
lint:
	flake8 src/ main.py tests/ --max-line-length=100 --ignore=E203,W503

# Format code
format:
	black src/ main.py tests/ --line-length=100

# Type checking
typecheck:
	mypy src/ main.py --ignore-missing-imports

# Clean temporary files
clean:
	find . -type f -name "*.pyc" -delete
	find . -type d -name "__pycache__" -delete
	find . -type d -name "*.egg-info" -exec rm -rf {} +
	rm -rf .pytest_cache
	rm -rf .mypy_cache
	rm -f report.json

# Build Docker image
docker-build:
	docker build -t nginx-log-analyzer .

# Run with Docker
docker-run:
	docker run --rm -v "$(pwd):/app" nginx-log-analyzer tests/sample.log

# Example usage demonstration
example: install
	@echo "Running Nginx Log Analyzer with sample data..."
	python main.py tests/sample.log --output example-report.json
	@echo ""
	@echo "Generated report: example-report.json"
	@echo ""
	@echo "Available commands:"
	@echo "  make run          # Run with sample data"
	@echo "  make test         # Run tests"
	@echo "  make lint         # Check code style"
	@echo "  make format       # Format code"
	@echo "  make docker-build # Build Docker image"
	@echo "  make docker-run   # Run in Docker"