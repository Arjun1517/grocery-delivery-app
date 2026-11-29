#!/usr/bin/env python3
"""
Check Render deployment status and attempt to diagnose issues
"""

import subprocess
import sys
import time
from datetime import datetime

def run_command(cmd):
    """Run shell command and return output"""
    try:
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=30)
        return result.returncode, result.stdout, result.stderr
    except subprocess.TimeoutExpired:
        return -1, "", "Command timeout"
    except Exception as e:
        return -1, "", str(e)

def print_header(text):
    """Print formatted header"""
    print("\n" + "="*60)
    print(f"  {text}")
    print("="*60)

def main():
    print_header("Render Deployment Status Checker")
    print(f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    render_url = "https://grocery-delivery-app.onrender.com"
    
    print_header("Checking Service Connectivity")
    
    # Test 1: Health endpoint
    print("\n1. Testing health endpoint...")
    code, stdout, stderr = run_command(f"curl -s -w '%{{http_code}}' {render_url}/api/health 2>&1 | tail -c 3")
    
    if code == 0 and stdout.strip():
        http_code = stdout.strip()
        print(f"   HTTP Status: {http_code}")
        
        if http_code == "200":
            print("   ✅ Service is LIVE!")
        elif http_code == "000":
            print("   ⏳ Service not responding (building or sleeping)")
        else:
            print(f"   ⚠️  Unexpected status code: {http_code}")
    else:
        print("   ⏳ Service not yet responding")
    
    # Test 2: Try to get products
    print("\n2. Testing products endpoint...")
    code, stdout, stderr = run_command(f"curl -s {render_url}/api/products 2>&1 | head -c 100")
    
    if code == 0 and stdout:
        if "Fresh Apples" in stdout or '"id"' in stdout:
            print("   ✅ Products endpoint responding!")
            print(f"   Response preview: {stdout[:100]}")
        else:
            print("   ⚠️  Endpoint returned data but unexpected format")
    else:
        print("   ⏳ Products endpoint not responding yet")
    
    print_header("What to do next")
    print("""
Your options:

1. MANUAL REDEPLOY (Recommended):
   - Go to: https://dashboard.render.com/services
   - Click: "grocery-delivery-app"
   - Click: "Redeploy latest commit"
   - Wait: 15 minutes

2. CHECK LOGS:
   - Go to: https://dashboard.render.com/services
   - Click: "grocery-delivery-app"
   - Click: "Logs" tab
   - Look for error messages

3. COMMON FIXES:
   - Database connection: Verify Neon credentials in Render Environment
   - Build error: Check if Dockerfile is at root level
   - Port issue: Verify PORT=8080 is set
""")
    
    print_header("Service Information")
    print(f"Service Name: grocery-delivery-app")
    print(f"Runtime: Docker")
    print(f"Region: Oregon")
    print(f"Target URL: {render_url}")
    print(f"GitHub Repo: https://github.com/Arjun1517/grocery-delivery-app")

if __name__ == "__main__":
    main()
