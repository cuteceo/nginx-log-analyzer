"""Rich table reporter and JSON export functionality."""

import json
from typing import Dict, Any
from rich.console import Console
from rich.table import Table
from rich.panel import Panel
from rich.text import Text


class LogReporter:
    """Generate beautiful console reports and JSON exports."""
    
    def __init__(self):
        """Initialize reporter with Rich console."""
        self.console = Console()
    
    def create_table(self, title: str, headers: list, data: list) -> Table:
        """
        Create a Rich table with the given data.
        
        Args:
            title: Table title
            headers: List of column headers
            data: List of rows (each row is a list/tuple)
            
        Returns:
            Configured Rich Table object
        """
        table = Table(title=title, show_header=True, header_style="bold magenta")
        
        for header in headers:
            table.add_column(header, style="cyan", no_wrap=True)
        
        for row in data:
            table.add_row(*[str(item) for item in row])
        
        return table
    
    def print_top_ips_table(self, top_ips: list) -> None:
        """
        Print top IP addresses table.
        
        Args:
            top_ips: List of tuples (ip, count)
        """
        if not top_ips:
            self.console.print("[yellow]No IP data available[/yellow]")
            return
        
        table = self.create_table(
            "🔥 Top IP Addresses (Potential DDoS Sources)",
            ["IP Address", "Request Count", "% of Total"],
            [
                (ip, str(count), f"{(count/sum(c for _, c in top_ips)*100):.1f}%")
                for ip, count in top_ips
            ]
        )
        self.console.print(table)
    
    def print_top_urls_table(self, top_urls: list) -> None:
        """
        Print top URLs table.
        
        Args:
            top_urls: List of tuples (url, count)
        """
        if not top_urls:
            self.console.print("[yellow]No URL data available[/yellow]")
            return
        
        table = self.create_table(
            "🌐 Most Requested URLs",
            ["URL", "Request Count", "% of Total"],
            [
                (url[:80] + "..." if len(url) > 80 else url, str(count), 
                 f"{(count/sum(c for _, c in top_urls)*100):.1f}%")
                for url, count in top_urls
            ]
        )
        self.console.print(table)
    
    def print_status_distribution_table(self, status_dist: Dict[str, int]) -> None:
        """
        Print status code distribution table.
        
        Args:
            status_dist: Dictionary mapping status codes to counts
        """
        if not status_dist:
            self.console.print("[yellow]No status code data available[/yellow]")
            return
        
        total = sum(status_dist.values())
        status_colors = {
            '200': 'green', '201': 'green', '204': 'green',
            '301': 'blue', '302': 'blue',
            '400': 'yellow', '401': 'yellow', '403': 'yellow', '404': 'red',
            '500': 'red', '502': 'red', '503': 'red'
        }
        
        table = self.create_table(
            "📊 HTTP Status Code Distribution",
            ["Status Code", "Count", "% of Total", "Description"],
            [
                (
                    f"[{status_colors.get(code, 'white')}]{code}[/{status_colors.get(code, 'white')}]",
                    str(count),
                    f"{(count/total*100):.1f}%",
                    self._get_status_description(code)
                )
                for code, count in sorted(status_dist.items())
            ]
        )
        self.console.print(table)
    
    def print_summary_panel(self, stats: Dict[str, Any]) -> None:
        """
        Print summary statistics panel.
        
        Args:
            stats: Dictionary containing summary statistics
        """
        summary_text = Text()
        summary_text.append(f"Total Requests: ", style="bold")
        summary_text.append(f"{stats['total_requests']:,}", style="cyan")
        summary_text.append("\n")
        
        summary_text.append(f"Unique IPs: ", style="bold")
        summary_text.append(f"{stats['unique_ips']:,}", style="cyan")
        summary_text.append("\n")
        
        summary_text.append(f"Success Rate: ", style="bold")
        summary_text.append(f"{stats['success_rate']:.1f}%", style="green" if stats['success_rate'] > 90 else "yellow")
        summary_text.append("\n")
        
        summary_text.append(f"Error Rate: ", style="bold")
        summary_text.append(f"{stats['error_rate']:.1f}%", style="red" if stats['error_rate'] > 5 else "green")
        
        panel = Panel(
            summary_text,
            title="📈 Summary Statistics",
            border_style="blue",
            padding=(1, 2)
        )
        self.console.print(panel)
    
    def print_full_report(self, stats: Dict[str, Any]) -> None:
        """
        Print complete analysis report.
        
        Args:
            stats: Summary statistics dictionary from LogAnalyzer
        """
        self.console.print("\n")
        self.console.print("🔍 Nginx Log Analysis Report", style="bold blue", justify="center")
        self.console.print("=" * 50, style="blue")
        self.console.print("\n")
        
        self.print_summary_panel(stats)
        self.console.print("\n")
        
        self.print_top_ips_table(stats['top_ips'])
        self.console.print("\n")
        
        self.print_top_urls_table(stats['top_urls'])
        self.console.print("\n")
        
        self.print_status_distribution_table(stats['status_distribution'])
        self.console.print("\n")
    
    def export_to_json(self, stats: Dict[str, Any], filename: str) -> None:
        """
        Export analysis results to JSON file.
        
        Args:
            stats: Summary statistics dictionary from LogAnalyzer
            filename: Output JSON filename
        """
        try:
            with open(filename, 'w', encoding='utf-8') as f:
                json.dump(stats, f, indent=2, ensure_ascii=False, default=str)
            self.console.print(f"✅ Report exported to {filename}", style="green")
        except Exception as e:
            self.console.print(f"❌ Failed to export to {filename}: {e}", style="red")
    
    def _get_status_description(self, code: str) -> str:
        """Get human-readable description for HTTP status codes."""
        descriptions = {
            '200': 'OK', '201': 'Created', '204': 'No Content',
            '301': 'Moved Permanently', '302': 'Found',
            '400': 'Bad Request', '401': 'Unauthorized', '403': 'Forbidden',
            '404': 'Not Found', '500': 'Internal Server Error',
            '502': 'Bad Gateway', '503': 'Service Unavailable'
        }
        return descriptions.get(code, 'Unknown')