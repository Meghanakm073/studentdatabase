import unittest
import json
import os
import sys

# Add backend root to sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app
from extensions import db
from models import User, Task

class TaskManagerTestCase(unittest.TestCase):
    def setUp(self):
        """Set up test Flask app instance with in-memory SQLite database."""
        self.app = create_app()
        self.app.config['TESTING'] = True
        self.app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        self.client = self.app.test_client()

        with self.app.app_context():
            db.create_all()

    def tearDown(self):
        """Clean up database after test run."""
        with self.app.app_context():
            db.session.remove()
            db.drop_all()

    def register_user(self, name, email, password, confirm_password):
        return self.client.post(
            '/api/auth/register',
            data=json.dumps({
                'name': name,
                'email': email,
                'password': password,
                'confirm_password': confirm_password
            }),
            content_type='application/json'
        )

    def login_user(self, email, password):
        return self.client.post(
            '/api/auth/login',
            data=json.dumps({
                'email': email,
                'password': password
            }),
            content_type='application/json'
        )

    def get_auth_header(self, token):
        return {'Authorization': f'Bearer {token}'}

    # --- AUTHENTICATION TESTS ---

    def test_user_registration_success(self):
        res = self.register_user('Alice Smith', 'alice@example.com', 'password123', 'password123')
        data = json.loads(res.data)
        self.assertEqual(res.status_code, 201)
        self.assertTrue(data['success'])
        self.assertEqual(data['user']['email'], 'alice@example.com')
        self.assertIn('token', data)

    def test_registration_validation_errors(self):
        # Mismatched passwords
        res1 = self.register_user('Bob', 'bob@example.com', 'password123', 'different')
        self.assertEqual(res1.status_code, 400)

        # Short password
        res2 = self.register_user('Bob', 'bob@example.com', 'short', 'short')
        self.assertEqual(res2.status_code, 400)

        # Invalid email
        res3 = self.register_user('Bob', 'invalid-email', 'password123', 'password123')
        self.assertEqual(res3.status_code, 400)

    def test_duplicate_email_registration(self):
        self.register_user('Alice', 'alice@example.com', 'password123', 'password123')
        res = self.register_user('Alice Clone', 'alice@example.com', 'password123', 'password123')
        self.assertEqual(res.status_code, 400)
        data = json.loads(res.data)
        self.assertFalse(data['success'])

    def test_user_login(self):
        self.register_user('Charlie', 'charlie@example.com', 'mypassword', 'mypassword')
        
        # Valid credentials
        res = self.login_user('charlie@example.com', 'mypassword')
        data = json.loads(res.data)
        self.assertEqual(res.status_code, 200)
        self.assertTrue(data['success'])
        self.assertIn('token', data)

        # Invalid password
        res_invalid = self.login_user('charlie@example.com', 'wrongpassword')
        self.assertEqual(res_invalid.status_code, 401)

    def test_get_current_user_me(self):
        reg = self.register_user('Dave', 'dave@example.com', 'password123', 'password123')
        token = json.loads(reg.data)['token']

        res = self.client.get('/api/auth/me', headers=self.get_auth_header(token))
        data = json.loads(res.data)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(data['user']['name'], 'Dave')

    # --- TASK CRUD TESTS ---

    def test_task_lifecycle(self):
        reg = self.register_user('Task User', 'user@example.com', 'password123', 'password123')
        token = json.loads(reg.data)['token']
        headers = self.get_auth_header(token)

        # 1. Create task
        create_res = self.client.post(
            '/api/tasks',
            data=json.dumps({
                'title': 'Complete DBMS Assignment',
                'description': 'Finish SQL queries',
                'priority': 'HIGH',
                'due_date': '2026-08-25'
            }),
            headers=headers,
            content_type='application/json'
        )
        self.assertEqual(create_res.status_code, 201)
        task_data = json.loads(create_res.data)['task']
        task_id = task_data['id']
        self.assertEqual(task_data['status'], 'TODO')

        # 2. Get tasks list
        get_res = self.client.get('/api/tasks', headers=headers)
        tasks_list = json.loads(get_res.data)['tasks']
        self.assertEqual(len(tasks_list), 1)
        self.assertEqual(tasks_list[0]['title'], 'Complete DBMS Assignment')

        # 3. Edit task
        update_res = self.client.put(
            f'/api/tasks/{task_id}',
            data=json.dumps({
                'title': 'Complete DBMS Assignment Updated',
                'description': 'Updated details',
                'priority': 'MEDIUM',
                'due_date': '2026-08-30'
            }),
            headers=headers,
            content_type='application/json'
        )
        self.assertEqual(update_res.status_code, 200)
        updated_task = json.loads(update_res.data)['task']
        self.assertEqual(updated_task['title'], 'Complete DBMS Assignment Updated')

        # 4. Toggle task status (TODO -> COMPLETED)
        toggle_res = self.client.patch(f'/api/tasks/{task_id}/toggle', headers=headers)
        self.assertEqual(toggle_res.status_code, 200)
        toggled_task = json.loads(toggle_res.data)['task']
        self.assertEqual(toggled_task['status'], 'COMPLETED')

        # 5. Delete task
        delete_res = self.client.delete(f'/api/tasks/{task_id}', headers=headers)
        self.assertEqual(delete_res.status_code, 200)

        # Verify deletion
        get_after_delete = self.client.get('/api/tasks', headers=headers)
        self.assertEqual(len(json.loads(get_after_delete.data)['tasks']), 0)

    # --- TASK ISOLATION SECURITY TESTS ---

    def test_user_task_isolation(self):
        # Register User A and create task
        reg_a = self.register_user('User A', 'usera@example.com', 'password123', 'password123')
        token_a = json.loads(reg_a.data)['token']
        headers_a = self.get_auth_header(token_a)

        task_res = self.client.post(
            '/api/tasks',
            data=json.dumps({'title': "User A's Secret Task", 'priority': 'HIGH'}),
            headers=headers_a,
            content_type='application/json'
        )
        task_id = json.loads(task_res.data)['task']['id']

        # Register User B
        reg_b = self.register_user('User B', 'userb@example.com', 'password123', 'password123')
        token_b = json.loads(reg_b.data)['token']
        headers_b = self.get_auth_header(token_b)

        # User B fetches tasks -> Should see 0 tasks
        get_b = self.client.get('/api/tasks', headers=headers_b)
        tasks_b = json.loads(get_b.data)['tasks']
        self.assertEqual(len(tasks_b), 0)

        # User B attempts to edit User A's task -> Should receive 403 Unauthorized
        edit_b = self.client.put(
            f'/api/tasks/{task_id}',
            data=json.dumps({'title': "Hacked Task Title"}),
            headers=headers_b,
            content_type='application/json'
        )
        self.assertEqual(edit_b.status_code, 403)

        # User B attempts to delete User A's task -> Should receive 403 Unauthorized
        del_b = self.client.delete(f'/api/tasks/{task_id}', headers=headers_b)
        self.assertEqual(del_b.status_code, 403)

        # User B attempts to toggle User A's task -> Should receive 403 Unauthorized
        toggle_b = self.client.patch(f'/api/tasks/{task_id}/toggle', headers=headers_b)
        self.assertEqual(toggle_b.status_code, 403)

if __name__ == '__main__':
    unittest.main()
