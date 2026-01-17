import requests
import sys
import json
from datetime import datetime, timedelta

class GymTrainerAPITester:
    def __init__(self, base_url="https://fitnesscoach-18.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if files:
                # Remove Content-Type for file uploads
                headers.pop('Content-Type', None)
                
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                if files:
                    response = requests.post(url, data=data, files=files, headers=headers)
                else:
                    response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if success:
                try:
                    response_data = response.json()
                    details += f", Response: {json.dumps(response_data, indent=2)[:200]}..."
                    self.log_test(name, True, details)
                    return True, response_data
                except:
                    self.log_test(name, True, details)
                    return True, {}
            else:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except:
                    details += f", Raw response: {response.text[:200]}"
                self.log_test(name, False, details)
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_signup(self):
        """Test user signup"""
        test_email = f"testuser_{datetime.now().strftime('%H%M%S')}@test.com"
        signup_data = {
            "email": test_email,
            "password": "TestPass123!",
            "name": "Test User"
        }
        
        success, response = self.run_test("User Signup", "POST", "auth/signup", 200, signup_data)
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_login(self):
        """Test user login with existing credentials"""
        if not self.token:
            return False
            
        # Try to login with the same credentials used in signup
        login_data = {
            "email": f"testuser_{datetime.now().strftime('%H%M%S')}@test.com",
            "password": "TestPass123!"
        }
        
        success, response = self.run_test("User Login", "POST", "auth/login", 200, login_data)
        return success

    def test_get_profile(self):
        """Test get user profile"""
        if not self.token:
            return False
        return self.run_test("Get Profile", "GET", "user/profile", 200)[0]

    def test_update_profile(self):
        """Test update user profile"""
        if not self.token:
            return False
            
        profile_data = {
            "name": "Updated Test User",
            "age": 25,
            "weight": 70.5,
            "height": 175.0,
            "fitness_goal": "muscle_gain"
        }
        
        return self.run_test("Update Profile", "PUT", "user/profile", 200, profile_data)[0]

    def test_create_exercise(self):
        """Test create exercise"""
        if not self.token:
            return False
            
        exercise_data = {
            "title": "Test Push-ups",
            "description": "Basic push-up exercise for chest and arms",
            "category": "strength",
            "duration": 15,
            "calories_per_minute": 8.5,
            "difficulty": "intermediate"
        }
        
        success, response = self.run_test("Create Exercise", "POST", "exercises", 200, exercise_data)
        if success and 'id' in response:
            self.exercise_id = response['id']
        return success

    def test_get_exercises(self):
        """Test get exercises"""
        return self.run_test("Get Exercises", "GET", "exercises", 200)[0]

    def test_get_exercises_by_category(self):
        """Test get exercises by category"""
        return self.run_test("Get Exercises by Category", "GET", "exercises?category=strength", 200)[0]

    def test_calorie_calculator(self):
        """Test calorie calculator"""
        calc_data = {
            "weight": 70,
            "duration": 30,
            "exercise_type": "running"
        }
        
        return self.run_test("Calorie Calculator", "POST", "calculator/calories", 200, calc_data)[0]

    def test_ai_chat(self):
        """Test AI chat functionality"""
        if not self.token:
            return False
            
        chat_data = {
            "message": "What's a good workout routine for beginners?"
        }
        
        return self.run_test("AI Chat", "POST", "ai/chat", 200, chat_data)[0]

    def test_generate_diet_plan(self):
        """Test diet plan generation"""
        if not self.token:
            return False
            
        return self.run_test("Generate Diet Plan", "POST", "diet/generate", 200, {})[0]

    def test_create_workout_plan(self):
        """Test create workout plan"""
        if not self.token:
            return False
            
        # First ensure we have an exercise
        if not hasattr(self, 'exercise_id'):
            self.test_create_exercise()
            
        workout_data = {
            "title": "Morning Workout",
            "exercises": [getattr(self, 'exercise_id', 'test-exercise-id')],
            "scheduled_date": (datetime.now() + timedelta(days=1)).isoformat()
        }
        
        success, response = self.run_test("Create Workout Plan", "POST", "workouts", 200, workout_data)
        if success and 'id' in response:
            self.workout_id = response['id']
        return success

    def test_get_workouts(self):
        """Test get workouts"""
        if not self.token:
            return False
        return self.run_test("Get Workouts", "GET", "workouts", 200)[0]

    def test_complete_workout(self):
        """Test complete workout"""
        if not self.token or not hasattr(self, 'workout_id'):
            return False
            
        return self.run_test("Complete Workout", "PUT", f"workouts/{self.workout_id}/complete", 200, {})[0]

    def test_add_progress(self):
        """Test add progress"""
        if not self.token:
            return False
            
        progress_data = {
            "weight": 70.0,
            "calories_burned": 250.5,
            "workout_duration": 45,
            "exercises_completed": 3
        }
        
        return self.run_test("Add Progress", "POST", "progress", 200, progress_data)[0]

    def test_get_progress(self):
        """Test get progress"""
        if not self.token:
            return False
        return self.run_test("Get Progress", "GET", "progress", 200)[0]

def main():
    print("🏋️ Starting Gym Trainer API Tests...")
    print("=" * 60)
    
    tester = GymTrainerAPITester()
    
    # Test sequence
    tests = [
        ("Root API", tester.test_root_endpoint),
        ("User Signup", tester.test_signup),
        ("Get Profile", tester.test_get_profile),
        ("Update Profile", tester.test_update_profile),
        ("Create Exercise", tester.test_create_exercise),
        ("Get Exercises", tester.test_get_exercises),
        ("Get Exercises by Category", tester.test_get_exercises_by_category),
        ("Calorie Calculator", tester.test_calorie_calculator),
        ("AI Chat", tester.test_ai_chat),
        ("Generate Diet Plan", tester.test_generate_diet_plan),
        ("Create Workout Plan", tester.test_create_workout_plan),
        ("Get Workouts", tester.test_get_workouts),
        ("Complete Workout", tester.test_complete_workout),
        ("Add Progress", tester.test_add_progress),
        ("Get Progress", tester.test_get_progress),
    ]
    
    # Run all tests
    for test_name, test_func in tests:
        try:
            test_func()
        except Exception as e:
            tester.log_test(test_name, False, f"Exception during test: {str(e)}")
    
    # Print summary
    print("\n" + "=" * 60)
    print(f"📊 TEST SUMMARY")
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed / tester.tests_run * 100):.1f}%")
    
    # Return results for further processing
    return {
        "total_tests": tester.tests_run,
        "passed_tests": tester.tests_passed,
        "failed_tests": tester.tests_run - tester.tests_passed,
        "success_rate": tester.tests_passed / tester.tests_run * 100 if tester.tests_run > 0 else 0,
        "test_results": tester.test_results
    }

if __name__ == "__main__":
    results = main()
    sys.exit(0 if results["failed_tests"] == 0 else 1)