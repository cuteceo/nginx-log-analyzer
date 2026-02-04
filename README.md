# 🔍 Nginx Log Analyzer

![Python](https://img.shields.io/badge/python-3.11-blue.svg)
![Rich](https://img.shields.io/badge/rich-terminal-d9006c.svg)
![Docker](https://img.shields.io/badge/docker-ready-2496ED.svg?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Code Style](https://img.shields.io/badge/code%20style-black-000000.svg)

**High-performance Nginx log analyzer with regex parsing and beautiful terminal output.**

A professional CLI tool designed for SREs and DevOps to quickly analyze access logs, detect potential DDoS attacks, and visualize traffic patterns directly in the terminal.

---

## 📸 Demo

![Analyzer Demo](demo_preview.png)

---

## 🚀 Features

*   **⚡ High Performance:** Uses `collections.Counter` for efficient O(n) data processing.
*   **🔍 Regex Parsing:** Robust parsing of standard Nginx Combined Log Format.
*   **🛡️ Security Metrics:** Instantly identifies Top-5 IPs (potential DDoS sources).
*   **📊 Rich Reporting:** Beautiful, readable tables in the terminal via `rich` library.
*   **💾 JSON Export:** Exports analysis results for further processing (e.g., in ELK/Grafana).
*   **🏗️ Type-safe:** Fully typed codebase using `dataclasses` and type hints.
*   **🐳 Dockerized:** Multi-stage build for a lightweight production image.

---

## 🛠 Tech Stack

*   **Language:** Python 3.11
*   **CLI:** Argparse
*   **UI:** Rich (Terminal formatting)
*   **Testing:** Pytest
*   **Build:** Docker & Makefile

---

## 📂 Project Structure

```tree
nginx-log-analyzer/
├── src/
│   └── log_analyzer/
│       ├── parser.py          # Regex log parser
│       ├── analyzer.py        # Logic with collections.Counter
│       └── reporter.py        # Rich tables & JSON export
├── tests/                     # Pytest suite
├── main.py                    # CLI entry point
├── Dockerfile                 # Multi-stage build
├── Makefile                   # Dev shortcuts
├── requirements.txt
└── README.md
```

---

## ⚡ Quick Start

### 1. Installation
```bash
git clone https://github.com/cuteceo/nginx-log-analyzer.git
cd nginx-log-analyzer
make install
```

### 2. Run with sample data
```bash
make run
```

### 3. Analyze your own logs
```bash
python main.py /var/log/nginx/access.log
```

---

## 📖 Usage

### Basic Analysis
```bash
# Analyze a log file and show table in terminal
python main.py access.log

# Save results to JSON file
python main.py access.log --output report.json

# JSON output only (silent mode)
python main.py access.log --json-only
```

### Advanced Options
```bash
# Verbose mode (shows parsing warnings)
python main.py access.log --verbose

# Show help
python main.py --help
```

---

## 📊 Sample Output

```text
🔍 Nginx Log Analysis Report
==================================================

📈 Summary Statistics
┌─────────────────────────┬───────────┐
│ Total Requests          │    18     │
│ Unique IPs              │    13     │
│ Success Rate            │   72.2%   │
│ Error Rate              │   11.1%   │
└─────────────────────────┴───────────┘

🔥 Top IP Addresses (Potential DDoS Sources)
┌─────────────┬───────────────┬───────────┐
│ IP Address  │ Request Count │ % of Total│
├─────────────┼───────────────┼───────────┤
│ 192.168.1.100│      4        │   22.2%   │
│ 192.168.1.101│      1        │    5.6%   │
└─────────────┴───────────────┴───────────┘
```

---

## 🐳 Docker Usage

This project supports **Multi-stage builds** to keep the image size minimal.

### Build Image
```bash
make docker-build
# OR
docker build -t nginx-log-analyzer .
```

### Run Container
Mount your current directory to analyze local logs:
```bash
docker run --rm -v "$(pwd):/app" nginx-log-analyzer /app/tests/sample.log
```

---

## 🧪 Development & Testing

We use `Makefile` to simplify daily tasks:

```bash
make test        # Run all tests with pytest
make lint        # Check code style (flake8, black, mypy)
make format      # Auto-format code
make clean       # Remove temporary files
```

### Log Format Support
Currently supports the standard **Nginx Combined Format**:
```text
IP - - [timestamp] "METHOD URL HTTP/version" status size "referer" "user-agent"
```

---

## 🤝 Contributing

Contributions are welcome!
1.  Fork the repository.
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes.
4.  Push to the branch.
5.  Open a Pull Request.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
