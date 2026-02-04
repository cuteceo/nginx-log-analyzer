"""Nginx log parser with regex pattern matching."""

import re
from dataclasses import dataclass
from datetime import datetime
from typing import Optional


@dataclass
class LogEntry:
    """Represents a single nginx log entry with extracted fields."""
    
    ip: str
    timestamp: datetime
    method: str
    url: str
    status_code: int
    user_agent: Optional[str] = None
    
    def __post_init__(self):
        """Validate data after initialization."""
        if not isinstance(self.ip, str) or not self.ip:
            raise ValueError("IP address must be a non-empty string")
        
        if not isinstance(self.method, str) or not self.method:
            raise ValueError("Method must be a non-empty string")
        
        if not isinstance(self.url, str) or not self.url:
            raise ValueError("URL must be a non-empty string")
        
        if not isinstance(self.status_code, int) or not 100 <= self.status_code <= 599:
            raise ValueError("Status code must be an integer between 100-599")


class NginxLogParser:
    """Parser for nginx access logs using regular expressions."""
    
    def __init__(self):
        """Initialize parser with regex pattern for nginx combined log format."""
        # Combined log format: IP - - [timestamp] "method URL protocol" status size "referer" "user-agent"
        self.pattern = re.compile(
            r'(?P<ip>\d+\.\d+\.\d+\.\d+) - - \[(?P<timestamp>[^\]]+)\] '
            r'"(?P<method>[A-Z]+) (?P<url>[^"]+) HTTP/[^"]*" '
            r'(?P<status>\d{3}) \d+ "[^"]*" "(?P<user_agent>[^"]*)"'
        )
    
    def parse_line(self, line: str) -> Optional[LogEntry]:
        """
        Parse a single log line into a LogEntry object.
        
        Args:
            line: A single line from nginx access log
            
        Returns:
            LogEntry object if parsing succeeds, None otherwise
        """
        line = line.strip()
        if not line:
            return None
            
        match = self.pattern.match(line)
        if not match:
            return None
        
        try:
            timestamp_str = match.group('timestamp')
            timestamp = datetime.strptime(timestamp_str, '%d/%b/%Y:%H:%M:%S %z')
            
            return LogEntry(
                ip=match.group('ip'),
                timestamp=timestamp,
                method=match.group('method'),
                url=match.group('url'),
                status_code=int(match.group('status')),
                user_agent=match.group('user_agent') if match.group('user_agent') != '-' else None
            )
        except (ValueError, AttributeError) as e:
            print(f"Warning: Failed to parse line: {line[:100]}... Error: {e}")
            return None