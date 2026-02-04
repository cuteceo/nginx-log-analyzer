"""Pytest tests for nginx log parser and analyzer."""

import pytest
from datetime import datetime
from src.log_analyzer.parser import NginxLogParser, LogEntry
from src.log_analyzer.analyzer import LogAnalyzer


class TestLogEntry:
    """Test LogEntry dataclass validation."""
    
    def test_valid_log_entry(self):
        """Test creating a valid LogEntry."""
        timestamp = datetime.now()
        entry = LogEntry(
            ip="192.168.1.1",
            timestamp=timestamp,
            method="GET",
            url="/api/users",
            status_code=200
        )
        assert entry.ip == "192.168.1.1"
        assert entry.timestamp == timestamp
        assert entry.method == "GET"
        assert entry.url == "/api/users"
        assert entry.status_code == 200
        assert entry.user_agent is None
    
    def test_invalid_ip(self):
        """Test LogEntry with invalid IP address."""
        with pytest.raises(ValueError, match="IP address must be a non-empty string"):
            LogEntry("", datetime.now(), "GET", "/", 200)
    
    def test_invalid_status_code(self):
        """Test LogEntry with invalid status code."""
        with pytest.raises(ValueError, match="Status code must be an integer between 100-599"):
            LogEntry("192.168.1.1", datetime.now(), "GET", "/", 99)


class TestNginxLogParser:
    """Test Nginx log parser regex patterns."""
    
    def setup_method(self):
        """Set up parser instance."""
        self.parser = NginxLogParser()
    
    def test_valid_log_line_parsing(self):
        """Test parsing a valid nginx log line."""
        log_line = (
            '192.168.1.100 - - [25/Dec/2023:10:00:00 +0000] '
            '"GET /index.html HTTP/1.1" 200 1234 "http://example.com" "Mozilla/5.0"'
        )
        
        entry = self.parser.parse_line(log_line)
        
        assert entry is not None
        assert entry.ip == "192.168.1.100"
        assert entry.method == "GET"
        assert entry.url == "/index.html"
        assert entry.status_code == 200
        assert entry.user_agent == "Mozilla/5.0"
        assert entry.timestamp.year == 2023
        assert entry.timestamp.month == 12
    
    def test_different_status_codes(self):
        """Test parsing various HTTP status codes."""
        test_cases = [
            ('192.168.1.1 - - [25/Dec/2023:10:00:00 +0000] "GET /not-found HTTP/1.1" 404 0 "-" "-"', 404),
            ('192.168.1.2 - - [25/Dec/2023:10:00:00 +0000] "POST /api/users HTTP/1.1" 500 234 "-" "-"', 500),
            ('192.168.1.3 - - [25/Dec/2023:10:00:00 +0000] "GET /redirect HTTP/1.1" 301 0 "-" "-"', 301),
        ]
        
        for log_line, expected_status in test_cases:
            entry = self.parser.parse_line(log_line)
            assert entry is not None
            assert entry.status_code == expected_status
    
    def test_different_http_methods(self):
        """Test parsing different HTTP methods."""
        test_cases = [
            ('192.168.1.1 - - [25/Dec/2023:10:00:00 +0000] "GET /api HTTP/1.1" 200 100 "-" "-"', "GET"),
            ('192.168.1.2 - - [25/Dec/2023:10:00:00 +0000] "POST /api HTTP/1.1" 201 200 "-" "-"', "POST"),
            ('192.168.1.3 - - [25/Dec/2023:10:00:00 +0000] "PUT /api HTTP/1.1" 200 150 "-" "-"', "PUT"),
            ('192.168.1.4 - - [25/Dec/2023:10:00:00 +0000] "DELETE /api HTTP/1.1" 204 0 "-" "-"', "DELETE"),
        ]
        
        for log_line, expected_method in test_cases:
            entry = self.parser.parse_line(log_line)
            assert entry is not None
            assert entry.method == expected_method
    
    def test_empty_line(self):
        """Test parsing empty line."""
        entry = self.parser.parse_line("")
        assert entry is None
    
        entry = self.parser.parse_line("   ")
        assert entry is None
    
    def test_malformed_log_line(self):
        """Test parsing malformed log lines."""
        malformed_lines = [
            "invalid log line",
            "192.168.1.1 - - [invalid timestamp] \"GET / HTTP/1.1\" 200 100 \"-\" \"-\"",
            "missing parts",
        ]
        
        for line in malformed_lines:
            entry = self.parser.parse_line(line)
            assert entry is None
    
    def test_user_agent_with_special_characters(self):
        """Test parsing User-Agent with special characters."""
        log_line = (
            '192.168.1.100 - - [25/Dec/2023:10:00:00 +0000] '
            '"GET /api HTTP/1.1" 200 100 "-" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"'
        )
        
        entry = self.parser.parse_line(log_line)
        assert entry is not None
        assert "Windows NT 10.0" in entry.user_agent


class TestLogAnalyzer:
    """Test LogAnalyzer functionality."""
    
    def setup_method(self):
        """Set up analyzer instance."""
        self.analyzer = LogAnalyzer()
    
    def test_add_entry_and_stats(self):
        """Test adding entries and getting statistics."""
        entry1 = LogEntry("192.168.1.1", datetime.now(), "GET", "/page1", 200)
        entry2 = LogEntry("192.168.1.2", datetime.now(), "POST", "/api", 404)
        entry3 = LogEntry("192.168.1.1", datetime.now(), "GET", "/page2", 500)
        
        self.analyzer.add_entry(entry1)
        self.analyzer.add_entry(entry2)
        self.analyzer.add_entry(entry3)
        
        assert self.analyzer.get_total_requests() == 3
        assert self.analyzer.get_unique_ips_count() == 2
        
        top_ips = self.analyzer.get_top_ips(2)
        assert len(top_ips) == 2
        assert top_ips[0] == ("192.168.1.1", 2)
        assert top_ips[1] == ("192.168.1.2", 1)
        
        status_dist = self.analyzer.get_status_distribution()
        assert status_dist == {"200": 1, "404": 1, "500": 1}
    
    def test_summary_statistics(self):
        """Test comprehensive summary statistics."""
        # Add sample data
        for i in range(5):
            self.analyzer.add_entry(LogEntry(f"192.168.1.{i}", datetime.now(), "GET", "/", 200))
        
        # Add some error cases
        self.analyzer.add_entry(LogEntry("192.168.1.10", datetime.now(), "GET", "/not-found", 404))
        self.analyzer.add_entry(LogEntry("192.168.1.11", datetime.now(), "POST", "/error", 500))
        
        stats = self.analyzer.get_summary_stats()
        
        assert stats['total_requests'] == 7
        assert stats['unique_ips'] == 7
        assert stats['success_rate'] == (5/7 * 100)
        assert stats['error_rate'] == (2/7 * 100)
        assert len(stats['top_ips']) == 5
        assert len(stats['status_distribution']) == 3
    
    def test_empty_analyzer(self):
        """Test analyzer with no entries."""
        stats = self.analyzer.get_summary_stats()
        
        assert stats['total_requests'] == 0
        assert stats['unique_ips'] == 0
        assert stats['success_rate'] == 0.0
        assert stats['error_rate'] == 0.0
        assert len(stats['top_ips']) == 0
        assert len(stats['top_urls']) == 0
        assert len(stats['status_distribution']) == 0