import os
import json
import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
import base64
from io import BytesIO
from PIL import Image
import re

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Sample vet database with locations
VET_DATABASE = {
    "new york": [
        {
            "name": "Manhattan Veterinary Center",
            "address": "123 Park Ave, New York, NY 10016",
            "phone": "(212) 555-0100",
            "hours": "Mon-Fri: 9AM-6PM, Sat: 10AM-4PM",
            "services": ["General Care", "Emergency", "Surgery", "Dental"],
            "rating": 4.8
        },
        {
            "name": "Upper West Side Animal Hospital",
            "address": "456 Amsterdam Ave, New York, NY 10024",
            "phone": "(212) 555-0200",
            "hours": "Mon-Sun: 8AM-8PM",
            "services": ["General Care", "Emergency", "Lab", "Ultrasound"],
            "rating": 4.6
        },
        {
            "name": "Brooklyn Pet Clinic",
            "address": "789 Flatbush Ave, Brooklyn, NY 11226",
            "phone": "(718) 555-0300",
            "hours": "Mon-Fri: 9AM-5PM, Sat: 10AM-3PM",
            "services": ["General Care", "Grooming", "Vaccination"],
            "rating": 4.7
        }
    ],
    "los angeles": [
        {
            "name": "West LA Veterinary Hospital",
            "address": "1234 Westwood Blvd, Los Angeles, CA 90024",
            "phone": "(310) 555-0100",
            "hours": "Mon-Fri: 9AM-6PM, Sat: 10AM-4PM",
            "services": ["General Care", "Emergency", "Surgery", "Cardiology"],
            "rating": 4.9
        },
        {
            "name": "Santa Monica Animal Care",
            "address": "567 Ocean Park Blvd, Santa Monica, CA 90405",
            "phone": "(310) 555-0200",
            "hours": "Mon-Sun: 8AM-8PM",
            "services": ["General Care", "Emergency", "Dental", "Rehabilitation"],
            "rating": 4.7
        }
    ],
    "chicago": [
        {
            "name": "Chicago Downtown Veterinary Clinic",
            "address": "100 N LaSalle St, Chicago, IL 60602",
            "phone": "(312) 555-0100",
            "hours": "Mon-Fri: 9AM-6PM, Sat: 10AM-3PM",
            "services": ["General Care", "Emergency", "Surgery", "Internal Medicine"],
            "rating": 4.8
        },
        {
            "name": "Lincoln Park Animal Hospital",
            "address": "2400 N Clark St, Chicago, IL 60614",
            "phone": "(773) 555-0200",
            "hours": "Mon-Sun: 8AM-9PM",
            "services": ["General Care", "Emergency", "Behavioral", "Grooming"],
            "rating": 4.6
        }
    ],
    "houston": [
        {
            "name": "Houston Midtown Veterinary Clinic",
            "address": "1515 Westheimer Rd, Houston, TX 77006",
            "phone": "(713) 555-0100",
            "hours": "Mon-Fri: 8AM-6PM, Sat: 9AM-3PM",
            "services": ["General Care", "Emergency", "Dental", "Preventive Care"],
            "rating": 4.7
        }
    ]
}

def get_ai_response(prompt):
    """Generate AI response using Google Generative AI"""
    try:
        import google.generativeai as genai  # type: ignore
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            return None
        
        genai.configure(api_key=api_key)  # type: ignore
        model = genai.GenerativeModel('gemini-2.0-flash')  # type: ignore
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"AI Error: {e}")
        return None

@app.route('/api/generate-care-tips', methods=['POST'])
def generate_care_tips():
    try:
        data = request.get_json()
        pet_name = data.get('petName', '')
        pet_type = data.get('petType', '')
        breed = data.get('breed', '')
        age = data.get('age', '')
        weight = data.get('weight', '')
        health_concerns = data.get('healthConcerns', '')
        allergies = data.get('allergies', '')
        medications = data.get('medications', '')

        prompt = f"""
        Generate CONCISE personalized pet care advice (10-15 sentences max) for:
        - Pet Name: {pet_name}
        - Pet Type: {pet_type}
        - Breed: {breed}
        - Age: {age} years
        - Weight: {weight} lbs
        - Health Concerns: {health_concerns}
        - Known Allergies: {allergies}
        - Current Medications: {medications}
        
        Provide SHORT, high-quality advice covering:
        1. Daily care routine (feeding, exercise, grooming)
        2. Key health recommendations
        3. Important warning signs
        4. Recommended supplements if needed
        
        Keep it concise, clear, and practical. Use 10-15 sentences maximum.
        """

        response_text = get_ai_response(prompt)
        
        if response_text:
            return jsonify({
                'success': True,
                'careTips': response_text
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Could not generate care tips. Please check your API key.'
            }), 500
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/emergency-checklist', methods=['GET', 'POST'])
def emergency_checklist():
    try:
        # Handle both GET (generic) and POST (personalized) requests
        if request.method == 'POST':
            data = request.get_json()
            pet_name = data.get('petName', 'Your pet')
            pet_type = data.get('petType', 'pet')
            health_concerns = data.get('healthConcerns', '')
            age = data.get('age', '')
            
            prompt = f"""
            Generate a SHORT and CONCISE emergency checklist (6-10 bullet points max) for a {pet_type} named {pet_name}.
            Pet's age: {age} years
            Health concerns: {health_concerns}
            
            Create a practical emergency checklist with:
            - Critical warning signs to watch for
            - Essential emergency items to keep
            - Immediate steps during an emergency
            
            Format as a bulleted list. Be very concise and practical. No introductory text.
            """
        else:
            # Generic checklist for GET request
            prompt = """
            Provide a SHORT emergency checklist for pet illnesses (5-8 bullet points max). Include:
            - Critical warning signs
            - Essential emergency kit items
            - Immediate actions
            
            Be very concise and practical.
            """

        response_text = get_ai_response(prompt)
        
        if response_text:
            return jsonify({
                'success': True,
                'checklist': response_text
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Could not generate checklist. Please check your API key.'
            }), 500
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/nearby-vets', methods=['POST'])
def nearby_vets():
    try:
        data = request.get_json()
        location = data.get('location', '').lower().strip()

        # Check if location exists in database
        vets = VET_DATABASE.get(location)
        
        if vets:
            return jsonify({
                'success': True,
                'vets': vets,
                'location': location,
                'message': f'Found {len(vets)} veterinary clinics in {location.title()}'
            })
        else:
            # If location not in database, generate realistic vet information
            prompt = f"""
            Generate a JSON list of 5 realistic veterinary clinics near {location}. 
            
            For each clinic provide:
            - name: Realistic veterinary clinic name
            - address: Realistic street address in {location}
            - phone: Realistic phone number in format (XXX) XXX-XXXX
            - hours: Operating hours like "Mon-Fri: 9AM-6PM, Sat: 10AM-4PM"
            - services: Array of services like ["General Care", "Emergency", "Surgery", "Dental", "Lab", "Ultrasound", "Vaccination"]
            - rating: Rating between 4.5 and 5.0
            
            Return ONLY valid JSON array, no other text. Example format:
            [
              {{
                "name": "Clinic Name",
                "address": "123 Main St, City, State 12345",
                "phone": "(555) 123-4567",
                "hours": "Mon-Fri: 9AM-6PM, Sat: 10AM-4PM",
                "services": ["General Care", "Emergency"],
                "rating": 4.8
              }}
            ]
            """
            
            response_text = get_ai_response(prompt)
            
            if response_text:
                try:
                    # Parse the JSON response
                    import json
                    # Extract JSON from response (in case there's extra text)
                    json_start = response_text.find('[')
                    json_end = response_text.rfind(']') + 1
                    if json_start != -1 and json_end > json_start:
                        json_str = response_text[json_start:json_end]
                        generated_vets = json.loads(json_str)
                        return jsonify({
                            'success': True,
                            'vets': generated_vets,
                            'location': location,
                            'message': f'Found {len(generated_vets)} veterinary clinics in {location.title()}'
                        })
                    else:
                        raise ValueError("No JSON found in response")
                except (json.JSONDecodeError, ValueError) as e:  # type: ignore
                    # If JSON parsing fails, return the text as guidance
                    return jsonify({
                        'success': True,
                        'vets': None,
                        'location': location,
                        'guidance': response_text,
                        'message': f'Here\'s guidance for finding vets in {location}'
                    })
            else:
                return jsonify({
                    'success': False,
                    'error': f'Could not generate vet information for {location}'
                }), 500
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/diet-nutrition', methods=['POST'])
def diet_nutrition():
    try:
        data = request.get_json()
        pet_type = data.get('petType', '')
        age = data.get('age', '')
        weight = data.get('weight', '')
        health_concerns = data.get('healthConcerns', '')

        prompt = f"""
        Provide CONCISE nutrition and diet guidance (10-15 sentences max) for a {pet_type}:
        - Age: {age} years
        - Weight: {weight} lbs
        - Health Concerns: {health_concerns}
        
        Cover:
        1. Daily calorie needs
        2. Best food types
        3. Foods to avoid
        4. Feeding schedule
        5. Key supplements if needed
        
        Keep it practical and clear. Maximum 15 sentences.
        """

        response_text = get_ai_response(prompt)
        
        if response_text:
            return jsonify({
                'success': True,
                'nutrition': response_text
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Could not generate nutrition guidance.'
            }), 500
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/behavior-training', methods=['POST'])
def behavior_training():
    try:
        data = request.get_json()
        pet_type = data.get('petType', '')
        age = data.get('age', '')
        behavior_issues = data.get('behaviorIssues', '')

        prompt = f"""
        Provide CONCISE behavior and training guidance (10-15 sentences max) for a {pet_type}:
        - Age: {age} years
        - Behavior Issues: {behavior_issues}
        
        Cover:
        1. Root causes of the behavior
        2. Proven training techniques
        3. Step-by-step training plan
        4. Expected timeline
        5. When to get professional help
        
        Keep advice practical and clear. Maximum 15 sentences.
        """

        response_text = get_ai_response(prompt)
        
        if response_text:
            return jsonify({
                'success': True,
                'behavior': response_text
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Could not generate behavior guidance.'
            }), 500
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/export-care-plan', methods=['POST'])
def export_care_plan():
    try:
        data = request.get_json()
        pet_name = data.get('petName', 'Your Pet')
        pet_type = data.get('petType', '')
        breed = data.get('breed', '')
        age = data.get('age', '')
        care_tips = data.get('careTips', '')
        emergency_checklist = data.get('emergencyChecklist', '')
        vet_info = data.get('vetInfo', '')
        nutrition = data.get('nutrition', '')
        behavior = data.get('behavior', '')

        care_plan = f"""
================================================================================
                    PERSONALIZED PET CARE PLAN
================================================================================

Pet Name: {pet_name}
Pet Type: {pet_type}
Breed: {breed}
Age: {age} years

Generated by Pet Care Advice Generator
Generated Date: {__import__('datetime').datetime.now().strftime('%B %d, %Y')}

================================================================================
                         PERSONALIZED CARE TIPS
================================================================================
{care_tips}

================================================================================
                       NUTRITION & DIET GUIDANCE
================================================================================
{nutrition}

================================================================================
                      BEHAVIOR & TRAINING GUIDE
================================================================================
{behavior}

================================================================================
                      EMERGENCY CHECKLIST
================================================================================
{emergency_checklist}

================================================================================
                    VETERINARY INFORMATION
================================================================================
{vet_info}

================================================================================
                            NOTES
================================================================================
This care plan is personalized based on the information provided. Always consult
with your veterinarian before making significant changes to your pet's care routine.

Keep this plan accessible and review it regularly to ensure your pet receives
the best possible care.

================================================================================
"""

        return jsonify({
            'success': True,
            'carePlan': care_plan
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json()
        user_message = data.get('message', '')
        pet_data = data.get('petData', {})
        
        pet_name = pet_data.get('petName', 'Your pet')
        pet_type = pet_data.get('petType', 'pet')
        age = pet_data.get('age', '')
        health_concerns = pet_data.get('healthConcerns', '')
        allergies = pet_data.get('allergies', '')
        medications = pet_data.get('medications', '')
        
        # Create context-aware prompt
        prompt = f"""
        You are a knowledgeable and friendly pet care advisor.
        You have the following information about the user's pet:
        - Name: {pet_name}
        - Type: {pet_type}
        - Age: {age} years
        - Health Concerns: {health_concerns}
        - Allergies: {allergies}
        - Current Medications: {medications}
        
        The user is asking: {user_message}
        
        Provide a helpful, concise, and personalized response (2-3 sentences max) based on their pet's specific information.
        Be friendly and practical. If they ask about health, always recommend consulting a vet for serious concerns.
        """
        
        response_text = get_ai_response(prompt)
        
        if response_text:
            return jsonify({
                'success': True,
                'response': response_text
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Could not generate response. Please try again.'
            }), 500
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/analyze-image', methods=['POST'])
def analyze_image():
    try:
        if 'image' not in request.files:
            return jsonify({
                'success': False,
                'error': 'No image provided'
            }), 400
        
        file = request.files['image']
        
        # Read image
        image_data = file.read()
        image = Image.open(BytesIO(image_data))
        
        # Convert image to base64 for Gemini Vision API
        image_base64 = base64.standard_b64encode(image_data).decode('utf-8')
        
        # Determine image type
        image_mime_type = 'image/jpeg'
        filename = file.filename or 'image.jpg'
        if filename.lower().endswith('.png'):
            image_mime_type = 'image/png'
        elif filename.lower().endswith('.gif'):
            image_mime_type = 'image/gif'
        elif filename.lower().endswith('.webp'):
            image_mime_type = 'image/webp'
        
        # Use Gemini Vision API to analyze the image
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            return jsonify({
                'success': False,
                'error': 'API key not configured'
            }), 500
        
        import google.generativeai as genai  # type: ignore
        genai.configure(api_key=api_key)  # type: ignore
        model = genai.GenerativeModel('gemini-2.0-flash')  # type: ignore
        
        prompt = """
        Analyze this pet image and provide:
        1. **Detected Pet Type:** (Dog, Cat, Bird, Rabbit, etc.)
        2. **Estimated Breed:** (Be specific if possible)
        3. **Physical Condition:** (Health assessment based on appearance)
        4. **Apparent Age:** (Estimate if possible)
        5. **Visible Health Concerns:** (Any noticeable issues like matted fur, wounds, obesity, etc.)
        6. **Grooming Status:** (Well-groomed, needs grooming, etc.)
        7. **Facial Features:** (Notable characteristics of the pet's face if visible)
        8. **Recommendations:** (Based on what you observe)
        
        Be concise but thorough. Focus on observable characteristics only. If no pet is visible, please indicate that.
        """
        
        response = model.generate_content([
            {
                "mime_type": image_mime_type,
                "data": image_base64
            },
            prompt
        ])
        
        analysis_text = response.text
        
        # Extract breed from analysis using simple parsing
        detected_breed = "Unknown"
        detected_type = "Dog"  # Default
        
        lines = analysis_text.split('\n')
        for line in lines:
            if 'estimated breed' in line.lower() or 'breed:' in line.lower():
                # Extract text after the colon
                parts = line.split(':')
                if len(parts) > 1:
                    detected_breed = parts[1].strip()
                    detected_breed = re.sub(r'\*\*|\*|\#|\-', '', detected_breed).strip()
            if 'pet type' in line.lower() or 'detected pet' in line.lower():
                parts = line.split(':')
                if len(parts) > 1:
                    detected_type = parts[1].strip()
                    detected_type = re.sub(r'\*\*|\*|\#|\-', '', detected_type).strip()
                    # Normalize pet type
                    detected_type = detected_type.split()[0] if detected_type else "Dog"
        
        return jsonify({
            'success': True,
            'analysis': analysis_text,
            'detectedBreed': detected_breed,
            'petType': detected_type
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        'message': 'Pet Care Advice Generator API - Powered by Google Gemini AI',
        'version': '2.0',
        'endpoints': {
            'POST /api/generate-care-tips': 'Generate personalized care tips',
            'GET /api/emergency-checklist': 'Get emergency checklist',
            'POST /api/nearby-vets': 'Find nearby veterinarians',
            'POST /api/diet-nutrition': 'Get nutrition and diet guidance',
            'POST /api/behavior-training': 'Get behavior and training guidance',
            'POST /api/export-care-plan': 'Export comprehensive care plan',
            'POST /api/chat': 'Chat with AI about pet care',
            'POST /api/analyze-image': 'Analyze pet image for breed and health'
        }
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
