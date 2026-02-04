"""Log analysis logic using collections.Counter."""

from collections import Counter
from typing import Dict, List, Tuple
from .parser import LogEntry


class LogAnalyzer:
    """Analyze nginx log entries to extract meaningful metrics."""
    
    def __init__(self):
        """Initialize analyzer with empty counters."""
        self.entries: List[LogEntry] = []
        self.ip_counter: Counter = Counter()
        self.url_counter: Counter = Counter()
        self.status_counter: Counter = Counter()
    
    def add_entry(self, entry: LogEntry) -> None:
        """
        Add a log entry to the analysis.
        
        Args:
            entry: LogEntry object to add
        """
        self.entries.append(entry)
        self.ip_counter[entry.ip] += 1
        self.url_counter[entry.url] += 1
        self.status_counter[str(entry.status_code)] += 1
    
    def get_top_ips(self, limit: int = 5) -> List[Tuple[str, int]]:
        """
        Get top IP addresses by request count.
        
        Args:
            limit: Number of top IPs to return
            
        Returns:
            List of tuples (ip, count) sorted by count descending
        """
        return self.ip_counter.most_common(limit)
    
    def get_top_urls(self, limit: int = 5) -> List[Tuple[str, int]]:
        """
        Get top URLs by request count.
        
        Args:
            limit: Number of top URLs to return
            
        Returns:
            List of tuples (url, count) sorted by count descending
        """
        return self.url_counter.most_common(limit)
    
    def get_status_distribution(self) -> Dict[str, int]:
        """
        Get distribution of HTTP status codes.
        
        Returns:
            Dictionary mapping status codes to counts
        """
        return dict(self.status_counter)
    
    def get_total_requests(self) -> int:
        """
        Get total number of requests processed.
        
        Returns:
            Total number of log entries
        """
        return len(self.entries)
    
    def get_unique_ips_count(self) -> int:
        """
        Get number of unique IP addresses.
        
        Returns:
            Count of unique IP addresses
        """
        return len(self.ip_counter)
    
    def get_summary_stats(self) -> Dict[str, any]:
        """
        Get comprehensive summary statistics.
        
        Returns:
            Dictionary containing all key metrics
        """
        status_dist = self.get_status_distribution()
        
        return {
            'total_requests': self.get_total_requests(),
            'unique_ips': self.get_unique_ips_count(),
            'top_ips': self.get_top_ips(),
            'top_urls': self.get_top_urls(),
            'status_distribution': status_dist,
            'success_rate': (status_dist.get('200', 0) / self.get_total_requests() * 100) if self.get_total_requests() > 0 else 0.0,
            'error_rate': (
                (status_dist.get('404', 0) + status_dist.get('500', 0)) / self.get_total_requests() * 100
            ) if self.get_total_requests() > 0 else 0.0
        }