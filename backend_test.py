#!/usr/bin/env python3
import requests
import json
import uuid
import time
from pprint import pprint

# Base URL for the API
BASE_URL = "http://localhost:8001/api"

# Test results tracking
test_results = {
    "passed": 0,
    "failed": 0,
    "tests": []
}

def log_test(name, passed, response=None, error=None):
    """Log test results"""
    status = "PASSED" if passed else "FAILED"
    print(f"{status}: {name}")
    
    if not passed and response:
        print(f"  Status Code: {response.status_code}")
        try:
            print(f"  Response: {response.json()}")
        except:
            print(f"  Response: {response.text}")
    
    if error:
        print(f"  Error: {error}")
    
    test_results["tests"].append({
        "name": name,
        "passed": passed,
        "status_code": response.status_code if response else None,
        "response": response.json() if response and hasattr(response, 'json') else None,
        "error": str(error) if error else None
    })
    
    if passed:
        test_results["passed"] += 1
    else:
        test_results["failed"] += 1
    
    print("-" * 80)

def test_health_check():
    """Test the health check endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/health")
        log_test("Health Check", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test("Health Check", False, error=e)
        return None

def test_get_products():
    """Test getting all products"""
    try:
        response = requests.get(f"{BASE_URL}/products")
        log_test("Get All Products", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test("Get All Products", False, error=e)
        return None

def test_create_product(category_id):
    """Test creating a new product"""
    try:
        # Generate a unique SKU
        sku = f"TEST-{uuid.uuid4().hex[:8]}"
        
        product_data = {
            "name": "Test Product",
            "sku": sku,
            "description": "This is a test product created by the API test script",
            "price": 19.99,
            "cost": 9.99,
            "stock": 100,
            "category_id": category_id,
            "attributes": [
                {
                    "name": "Color",
                    "value": "Blue"
                },
                {
                    "name": "Size",
                    "value": "Medium"
                }
            ],
            "images": ["https://example.com/image1.jpg"],
            "status": "published"
        }
        
        response = requests.post(
            f"{BASE_URL}/products",
            json=product_data
        )
        
        log_test("Create Product", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test("Create Product", False, error=e)
        return None

def test_get_product(product_id):
    """Test getting a specific product"""
    try:
        response = requests.get(f"{BASE_URL}/products/{product_id}")
        log_test(f"Get Product {product_id}", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test(f"Get Product {product_id}", False, error=e)
        return None

def test_update_product(product_id):
    """Test updating a product"""
    try:
        update_data = {
            "name": "Updated Test Product",
            "description": "This product has been updated by the API test script",
            "price": 24.99
        }
        
        response = requests.put(
            f"{BASE_URL}/products/{product_id}",
            json=update_data
        )
        
        log_test(f"Update Product {product_id}", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test(f"Update Product {product_id}", False, error=e)
        return None

def test_delete_product(product_id):
    """Test deleting a product"""
    try:
        response = requests.delete(f"{BASE_URL}/products/{product_id}")
        log_test(f"Delete Product {product_id}", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test(f"Delete Product {product_id}", False, error=e)
        return None

def test_invalid_product_data():
    """Test validation for invalid product data"""
    try:
        # Missing required fields
        invalid_data = {
            "name": "Invalid Product"
            # Missing sku, description, price, cost, stock, category_id
        }
        
        response = requests.post(
            f"{BASE_URL}/products",
            json=invalid_data
        )
        
        # Should return 422 Unprocessable Entity for validation errors
        log_test("Invalid Product Data Validation", response.status_code == 422, response)
        return response.json() if response.status_code == 422 else None
    except Exception as e:
        log_test("Invalid Product Data Validation", False, error=e)
        return None

def test_get_categories():
    """Test getting all categories"""
    try:
        response = requests.get(f"{BASE_URL}/categories")
        log_test("Get All Categories", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test("Get All Categories", False, error=e)
        return None

def test_create_category():
    """Test creating a new category"""
    try:
        category_data = {
            "name": f"Test Category {uuid.uuid4().hex[:8]}",
            "description": "This is a test category created by the API test script"
        }
        
        response = requests.post(
            f"{BASE_URL}/categories",
            json=category_data
        )
        
        log_test("Create Category", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test("Create Category", False, error=e)
        return None

def test_get_category(category_id):
    """Test getting a specific category"""
    try:
        response = requests.get(f"{BASE_URL}/categories/{category_id}")
        log_test(f"Get Category {category_id}", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test(f"Get Category {category_id}", False, error=e)
        return None

def test_dashboard_stats():
    """Test getting dashboard statistics"""
    try:
        response = requests.get(f"{BASE_URL}/dashboard/stats")
        log_test("Dashboard Stats", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test("Dashboard Stats", False, error=e)
        return None

def test_recent_products():
    """Test getting recent products"""
    try:
        response = requests.get(f"{BASE_URL}/dashboard/recent-products")
        log_test("Recent Products", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test("Recent Products", False, error=e)
        return None

def test_get_suppliers():
    """Test getting all suppliers"""
    try:
        response = requests.get(f"{BASE_URL}/suppliers")
        log_test("Get All Suppliers", response.status_code == 200, response)
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        log_test("Get All Suppliers", False, error=e)
        return None

def run_all_tests():
    """Run all API tests"""
    print("=" * 80)
    print("STARTING API TESTS")
    print("=" * 80)
    
    # Test health check
    test_health_check()
    
    # Test categories
    categories = test_get_categories()
    if categories and len(categories) > 0:
        category_id = categories[0]["id"]
        test_get_category(category_id)
    else:
        # Create a category if none exist
        new_category = test_create_category()
        if new_category:
            category_id = new_category["id"]
            test_get_category(category_id)
        else:
            category_id = None
            print("WARNING: Could not get or create a category for product tests")
    
    # Test products
    products = test_get_products()
    
    # Create a new product
    if category_id:
        new_product = test_create_product(category_id)
        if new_product:
            product_id = new_product["id"]
            
            # Test getting the product
            test_get_product(product_id)
            
            # Test updating the product
            test_update_product(product_id)
            
            # Test deleting the product
            test_delete_product(product_id)
    
    # Test invalid product data
    test_invalid_product_data()
    
    # Test dashboard endpoints
    test_dashboard_stats()
    test_recent_products()
    
    # Test suppliers
    test_get_suppliers()
    
    # Print summary
    print("=" * 80)
    print(f"TEST SUMMARY: {test_results['passed']} passed, {test_results['failed']} failed")
    print("=" * 80)
    
    return test_results

if __name__ == "__main__":
    run_all_tests()