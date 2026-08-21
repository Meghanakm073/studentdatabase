from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.task import Task

tasks_bp = Blueprint('tasks', __name__, url_prefix='/api/tasks')

VALID_PRIORITIES = {'LOW', 'MEDIUM', 'HIGH'}
VALID_STATUSES = {'TODO', 'COMPLETED'}

@tasks_bp.route('', methods=['GET'])
@jwt_required()
def get_tasks():
    user_id = int(get_jwt_identity())
    tasks = Task.query.filter_by(user_id=user_id).order_by(Task.created_at.desc()).all()
    return jsonify({
        'success': True,
        'tasks': [task.to_dict() for task in tasks]
    }), 200


@tasks_bp.route('', methods=['POST'])
@jwt_required()
def create_task():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    title = data.get('title', '').strip()
    description = data.get('description', '').strip()
    priority = data.get('priority', 'MEDIUM').upper()
    due_date = data.get('due_date', '').strip()

    if not title:
        return jsonify({'success': False, 'message': 'Task title is required.'}), 400

    if priority not in VALID_PRIORITIES:
        priority = 'MEDIUM'

    task = Task(
        user_id=user_id,
        title=title,
        description=description,
        priority=priority,
        status='TODO',
        due_date=due_date
    )

    db.session.add(task)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Task created successfully.',
        'task': task.to_dict()
    }), 201


@tasks_bp.route('/<int:task_id>', methods=['PUT'])
@jwt_required()
def update_task(task_id):
    user_id = int(get_jwt_identity())
    task = db.session.get(Task, task_id)

    if not task:
        return jsonify({'success': False, 'message': 'Task not found.'}), 404

    # Security: Validate task ownership
    if task.user_id != user_id:
        return jsonify({'success': False, 'message': 'Unauthorized to edit this task.'}), 403

    data = request.get_json() or {}

    title = data.get('title', '').strip()
    if not title:
        return jsonify({'success': False, 'message': 'Task title is required.'}), 400

    priority = data.get('priority', task.priority).upper()
    if priority not in VALID_PRIORITIES:
        priority = task.priority

    task.title = title
    task.description = data.get('description', task.description).strip()
    task.priority = priority
    if 'due_date' in data:
        task.due_date = data.get('due_date', '').strip()

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Task updated successfully.',
        'task': task.to_dict()
    }), 200


@tasks_bp.route('/<int:task_id>', methods=['DELETE'])
@jwt_required()
def delete_task(task_id):
    user_id = int(get_jwt_identity())
    task = db.session.get(Task, task_id)

    if not task:
        return jsonify({'success': False, 'message': 'Task not found.'}), 404

    # Security: Validate task ownership
    if task.user_id != user_id:
        return jsonify({'success': False, 'message': 'Unauthorized to delete this task.'}), 403

    db.session.delete(task)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Task deleted successfully.'
    }), 200


@tasks_bp.route('/<int:task_id>/toggle', methods=['PATCH'])
@jwt_required()
def toggle_task(task_id):
    user_id = int(get_jwt_identity())
    task = db.session.get(Task, task_id)

    if not task:
        return jsonify({'success': False, 'message': 'Task not found.'}), 404

    # Security: Validate task ownership
    if task.user_id != user_id:
        return jsonify({'success': False, 'message': 'Unauthorized to modify this task.'}), 403

    # Toggle status
    task.status = 'COMPLETED' if task.status == 'TODO' else 'TODO'
    db.session.commit()

    return jsonify({
        'success': True,
        'message': f"Task marked as {task.status}.",
        'task': task.to_dict()
    }), 200
