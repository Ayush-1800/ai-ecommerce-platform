from flask import Flask, request, jsonify
from flask_cors import CORS
from models.nlp_processor import NLPProcessor
import logging

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

nlp_processor = NLPProcessor()

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'OK', 'service': 'voice'}), 200

@app.route('/process', methods=['POST'])
def process_command():
    """
    Process voice command and extract intent
    """
    try:
        data = request.get_json()
        
        if not data or 'command' not in data:
            return jsonify({
                'error': 'Missing command in request',
                'action': 'unknown',
                'message': 'Please provide a voice command'
            }), 400
        
        command = data.get('command', '').strip().lower()
        
        if not command:
            return jsonify({
                'error': 'Empty command',
                'action': 'unknown',
                'message': 'Please provide a voice command'
            }), 400
        
        logger.info(f"Processing voice command: {command}")
        
        result = nlp_processor.process(command)
        
        logger.info(f"Processed result: {result}")
        
        return jsonify(result), 200
        
    except Exception as e:
        logger.error(f"Error processing command: {str(e)}")
        return jsonify({
            'error': str(e),
            'action': 'unknown',
            'message': "Sorry, I couldn't understand that. Try saying 'show electronics' or 'search for laptops'"
        }), 500

@app.route('/test', methods=['GET'])
def test():
    """Test endpoint to verify service is working"""
    return jsonify({
        'status': 'working',
        'message': 'Voice service is operational',
        'sample_commands': [
            'show electronics',
            'search for laptops',
            'show grocery items',
            'find smartphones',
            'recommend something',
            'what is in my cart'
        ]
    }), 200

if __name__ == '__main__':
    logger.info("Starting Voice NLP Service on port 8004...")
    app.run(host='0.0.0.0', port=8004, debug=True)