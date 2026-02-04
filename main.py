#!/usr/bin/env python3
"""Main entry point for Nginx Log Analyzer."""

import argparse
import sys
from pathlib import Path

from src.log_analyzer.parser import NginxLogParser
from src.log_analyzer.analyzer import LogAnalyzer
from src.log_analyzer.reporter import LogReporter


def main():
    """Main function to handle command line interface and execute analysis."""
    parser = argparse.ArgumentParser(
        description="Analyze Nginx access logs for security and performance insights",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  %(prog)s access.log                          # Analyze log file
  %(prog)s access.log --output report.json    # Save JSON report
  %(prog)s access.log --json-only            # Only save JSON, no console output
        """
    )
    
    parser.add_argument(
        'logfile',
        help='Path to Nginx access log file'
    )
    
    parser.add_argument(
        '--output', '-o',
        help='Output JSON file path (default: report.json)',
        default='report.json'
    )
    
    parser.add_argument(
        '--json-only',
        help='Only generate JSON report, skip console output',
        action='store_true'
    )
    
    parser.add_argument(
        '--verbose', '-v',
        help='Enable verbose output with parsing warnings',
        action='store_true'
    )
    
    args = parser.parse_args()
    
    # Validate input file exists
    log_path = Path(args.logfile)
    if not log_path.exists():
        print(f"❌ Error: Log file '{args.logfile}' does not exist", file=sys.stderr)
        sys.exit(1)
    
    if not log_path.is_file():
        print(f"❌ Error: '{args.logfile}' is not a file", file=sys.stderr)
        sys.exit(1)
    
    # Initialize components
    log_parser = NginxLogParser()
    analyzer = LogAnalyzer()
    reporter = LogReporter()
    
    try:
        # Process log file
        print(f"🔍 Analyzing log file: {args.logfile}")
        
        with open(log_path, 'r', encoding='utf-8', errors='ignore') as f:
            line_count = 0
            parsed_count = 0
            
            for line_num, line in enumerate(f, 1):
                line_count += 1
                
                # Parse line
                entry = log_parser.parse_line(line)
                if entry:
                    analyzer.add_entry(entry)
                    parsed_count += 1
                elif args.verbose:
                    print(f"⚠️  Warning: Failed to parse line {line_num}: {line[:50]}...")
        
        if analyzer.get_total_requests() == 0:
            print("❌ Error: No valid log entries found. Check log format.", file=sys.stderr)
            sys.exit(1)
        
        # Generate analysis
        stats = analyzer.get_summary_stats()
        
        # Display results
        if not args.json_only:
            reporter.print_full_report(stats)
        
        # Export to JSON
        reporter.export_to_json(stats, args.output)
        
        # Print summary
        print(f"\n✅ Analysis complete!")
        print(f"📊 Processed {parsed_count:,} of {line_count:,} lines")
        print(f"📁 JSON report saved to: {args.output}")
        
    except KeyboardInterrupt:
        print("\n⚠️  Analysis interrupted by user", file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(f"❌ Error during analysis: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()