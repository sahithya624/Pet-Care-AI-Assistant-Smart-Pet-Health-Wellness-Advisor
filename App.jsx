import { useState } from 'react';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>🐾 Pet Care Advice Generator</h1>
        <p className="subtitle">AI-powered personalized care plans for your beloved pets</p>
      </header>
      <main className="app-main">
        <PetCareGenerator />
      </main>
    </div>
  );
}

function PetCareGenerator() {
  const [petData, setPetData] = useState({
    petName: '',
    petType: 'Dog',
    breed: '',
    age: '',
    weight: '',
    healthConcerns: '',
    allergies: '',
    medications: '',
    behaviorIssues: ''
  });

  const [careTips, setCareTips] = useState('');
  const [emergencyChecklist, setEmergencyChecklist] = useState('');
  const [nutrition, setNutrition] = useState('');
  const [behavior, setBehavior] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [error, setError] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imageAnalysis, setImageAnalysis] = useState('');
  const [imageLoading, setImageLoading] = useState(false);
  const [vetLocation, setVetLocation] = useState('');
  const [vets, setVets] = useState([]);
  const [vetsLoading, setVetsLoading] = useState(false);
  const [converterValue, setConverterValue] = useState('');
  const [converterUnit, setConverterUnit] = useState('kg');
  const [genderSuggestion, setGenderSuggestion] = useState('');
  const [showGenderOptions, setShowGenderOptions] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPetData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const generateCareTips = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/generate-care-tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(petData)
      });
      
      const data = await response.json();
      if (data.success) {
        setCareTips(data.careTips);
        setActiveTab('tips');
      } else {
        setError(data.error || 'Error generating care tips');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmergencyChecklist = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/emergency-checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(petData)
      });
      const data = await response.json();
      if (data.success) {
        setEmergencyChecklist(data.checklist);
        setActiveTab('emergency');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchNutritionGuidance = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/diet-nutrition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(petData)
      });
      
      const data = await response.json();
      if (data.success) {
        setNutrition(data.nutrition);
        setActiveTab('nutrition');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchBehaviorGuidance = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/behavior-training', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(petData)
      });
      
      const data = await response.json();
      if (data.success) {
        setBehavior(data.behavior);
        setActiveTab('behavior');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportCarePlan = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/export-care-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          petName: petData.petName,
          petType: petData.petType,
          breed: petData.breed,
          age: petData.age,
          careTips,
          emergencyChecklist,
          nutrition,
          behavior
        })
      });
      
      const data = await response.json();
      if (data.success) {
        const blob = new Blob([data.carePlan], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${petData.petName || 'pet'}-care-plan.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      setError('Error exporting care plan: ' + err.message);
    }
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMessage = {
      type: 'user',
      content: chatInput
    };
    
    setChatMessages(prev => [...prev, userMessage]);
    const currentInput = chatInput;
    setChatInput('');
    setLoading(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: currentInput,
          petData: petData
        })
      });
      
      const data = await response.json();
      if (data.success) {
        const assistantMessage = {
          type: 'assistant',
          content: data.response
        };
        setChatMessages(prev => [...prev, assistantMessage]);
      } else {
        setError(data.error || 'Error getting response');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Store image preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedImage(event.target.result);
    };
    reader.readAsDataURL(file);

    // Send to backend for analysis
    const formData = new FormData();
    formData.append('image', file);

    setImageLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/analyze-image', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        setImageAnalysis(data.analysis);
        // Auto-update pet type if breed detected
        if (data.detectedBreed) {
          setPetData(prev => ({
            ...prev,
            breed: data.detectedBreed,
            petType: data.petType || prev.petType
          }));
        }
      } else {
        setError(data.error || 'Error analyzing image');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setImageLoading(false);
    }
  };

  const findNearbyVets = async () => {
    if (!vetLocation.trim()) {
      setError('Please enter a location to search for vets');
      return;
    }
    
    setVetsLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:5000/api/nearby-vets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: vetLocation })
      });
      
      const data = await response.json();
      if (data.success) {
        setVets(data.vets || []);
      } else {
        setError(data.error || 'Error finding vets');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setVetsLoading(false);
    }
  };

  const identifyGender = () => {
    if (!petData.breed.trim()) {
      setError('Please enter a breed first');
      return;
    }
    
    // Common gender naming patterns for different breeds
    const breed = petData.breed.toLowerCase();
    let suggestion = 'Male';
    
    // Patterns that suggest female breeds
    const femalePatterns = ['queen', 'doe', 'hen', 'mare', 'nanny', 'lady', 'princess', 'belle', 'daisy', 'lucy', 'molly', 'sarah', 'emma', 'rose'];
    
    // Patterns that suggest male breeds
    const malePatterns = ['king', 'buck', 'rooster', 'stallion', 'tom', 'prince', 'rex', 'max', 'duke', 'charlie', 'buddy', 'simba'];
    
    // Check for female patterns
    if (femalePatterns.some(pattern => breed.includes(pattern))) {
      suggestion = 'Female';
    }
    // Check for male patterns
    else if (malePatterns.some(pattern => breed.includes(pattern))) {
      suggestion = 'Male';
    }
    // Default suggestions based on general breed characteristics
    else if (breed.includes('retriever') || breed.includes('shepherd') || breed.includes('husky')) {
      suggestion = 'Typically both, but popular as Male or Female';
    }
    
    setGenderSuggestion(suggestion);
    setShowGenderOptions(true);
    setError('');
  };

  return (
    <div className="pet-care-generator">
      {error && <div className="error-message">{error}</div>}
      
      <div className="tabs-container">
        <div className="tabs">
          <button className={activeTab === 'profile' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('profile')}>
            👤 Pet Profile
          </button>
          <button className={activeTab === 'tips' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('tips')}>
            💡 Care Tips
          </button>
          <button className={activeTab === 'nutrition' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('nutrition')}>
            🥗 Nutrition
          </button>
          <button className={activeTab === 'behavior' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('behavior')}>
            🎓 Behavior
          </button>
          <button className={activeTab === 'chat' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('chat')}>
            💬 Chat
          </button>
          <button className={activeTab === 'image' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('image')}>
            📸 Detect Breed
          </button>
          <button className={activeTab === 'vets' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('vets')}>
            🐶 Find Vets
          </button>
          <button className={activeTab === 'emergency' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('emergency')}>
            🚨 Emergency
          </button>
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'profile' && (
          <div className="profile-tab">
            <h2>Pet Information</h2>
            <div className="form-row">
              <div className="form-group">
                <label>Pet Name *</label>
                <input type="text" name="petName" value={petData.petName} onChange={handleInputChange} placeholder="e.g., Max" />
              </div>
              <div className="form-group">
                <label>Pet Type *</label>
                <select name="petType" value={petData.petType} onChange={handleInputChange}>
                  <option>Dog</option>
                  <option>Cat</option>
                  <option>Bird</option>
                  <option>Rabbit</option>
                  <option>Fish</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Breed</label>
                <input type="text" name="breed" value={petData.breed} onChange={handleInputChange} placeholder="e.g., Golden Retriever" />
              </div>
              <div className="form-group">
                <label>Age (years) *</label>
                <input type="number" name="age" value={petData.age} onChange={handleInputChange} placeholder="e.g., 3" min="0" step="0.1" />
              </div>
            </div>

            <div className="breed-detection-box">
              <h3>Detect Breed from Photo</h3>
              <p>Upload a photo of your pet to automatically detect the breed using AI</p>
              <div className="breed-upload-area">
                <input
                  type="file"
                  id="profile-image-input"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={imageLoading}
                  className="file-input"
                />
                <label htmlFor="profile-image-input" className="breed-upload-label">
                  <span className="upload-icon">📸</span>
                  <span>Click to upload or drag image</span>
                </label>
              </div>
              {imageLoading && <p className="loading-text">Analyzing image...</p>}
              {uploadedImage && (
                <div className="preview-container">
                  <img src={uploadedImage} alt="Pet preview" className="small-preview" />
                </div>
              )}
            </div>

            <div className="gender-identifier-box">
              <h3>Identify Gender by Breed</h3>
              <p>Get gender suggestions based on your pet's breed</p>
              <button className="identify-gender-btn" onClick={identifyGender} disabled={!petData.breed.trim()}>
                👦 Identify Gender
              </button>
              
              {showGenderOptions && genderSuggestion && (
                <div className="gender-result">
                  <p><strong>Suggestion based on breed:</strong> {genderSuggestion}</p>
                  <div className="gender-buttons">
                    <button 
                      className="gender-btn male" 
                      onClick={() => {
                        setPetData(prev => ({ ...prev, gender: 'Male' }));
                        setShowGenderOptions(false);
                      }}
                    >
                      👦 Male
                    </button>
                    <button 
                      className="gender-btn female" 
                      onClick={() => {
                        setPetData(prev => ({ ...prev, gender: 'Female' }));
                        setShowGenderOptions(false);
                      }}
                    >
                      👧 Female
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Weight (lbs)</label>
                <input type="number" name="weight" value={petData.weight} onChange={handleInputChange} placeholder="e.g., 45" min="0" />
              </div>
            </div>

            <div className="weight-converter-box">
              <h3>Weight Converter</h3>
              <p>Convert weight to pounds (lbs)</p>
              <div className="converter-input-group">
                <input
                  type="number"
                  value={converterValue}
                  onChange={(e) => setConverterValue(e.target.value)}
                  placeholder="Enter weight value"
                  className="converter-input"
                />
                <select value={converterUnit} onChange={(e) => setConverterUnit(e.target.value)} className="converter-select">
                  <option value="kg">Kilograms (kg)</option>
                  <option value="g">Grams (g)</option>
                  <option value="oz">Ounces (oz)</option>
                </select>
              </div>
              {converterValue && (
                <div className="converter-result">
                  <p>
                    <strong>{converterValue} {converterUnit}</strong> = <strong>
                      {(converterUnit === 'kg' ? parseFloat(converterValue) * 2.20462 : 
                        converterUnit === 'g' ? parseFloat(converterValue) / 453.592 : 
                        parseFloat(converterValue) / 16).toFixed(2)}
                    </strong> lbs
                  </p>
                  <button 
                    className="use-weight-btn" 
                    onClick={() => {
                      const lbs = converterUnit === 'kg' ? parseFloat(converterValue) * 2.20462 : 
                                  converterUnit === 'g' ? parseFloat(converterValue) / 453.592 : 
                                  parseFloat(converterValue) / 16;
                      setPetData(prev => ({ ...prev, weight: lbs.toFixed(2) }));
                      setConverterValue('');
                    }}
                  >
                    Use This Weight
                  </button>
                </div>
              )}
            </div>

            <div className="form-group full-width">
              <label>Health Concerns</label>
              <textarea name="healthConcerns" value={petData.healthConcerns} onChange={handleInputChange} placeholder="Describe any health issues or concerns..." />
            </div>

            <div className="form-group full-width">
              <label>Known Allergies</label>
              <textarea name="allergies" value={petData.allergies} onChange={handleInputChange} placeholder="List any known allergies..." />
            </div>

            <div className="form-group full-width">
              <label>Current Medications</label>
              <textarea name="medications" value={petData.medications} onChange={handleInputChange} placeholder="List current medications and dosages..." />
            </div>

            <div className="form-group full-width">
              <label>Behavior Issues</label>
              <textarea name="behaviorIssues" value={petData.behaviorIssues} onChange={handleInputChange} placeholder="Describe any behavior problems or training needs..." />
            </div>

            <button className="primary-btn" onClick={generateCareTips} disabled={loading}>
              {loading ? 'Generating...' : '✨ Generate Personalized Care Tips'}
            </button>
          </div>
        )}

        {activeTab === 'tips' && (
          <div className="content-tab">
            <h2>Your Personalized Care Tips</h2>
            {careTips ? (
              <div className="content-display">
                <div className="formatted-text" dangerouslySetInnerHTML={{ __html: careTips.replace(/\n/g, '<br />').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </div>
            ) : (
              <p>Generate care tips to see personalized recommendations.</p>
            )}
            <div className="action-buttons">
              <button className="primary-btn" onClick={fetchNutritionGuidance} disabled={loading}>📊 Get Nutrition Guidance</button>
              <button className="primary-btn" onClick={fetchBehaviorGuidance} disabled={loading}>🎯 Get Behavior Training Tips</button>
              <button className="primary-btn" onClick={exportCarePlan} disabled={loading}>💾 Export Care Plan</button>
            </div>
          </div>
        )}

        {activeTab === 'nutrition' && (
          <div className="content-tab">
            <h2>Nutrition & Diet Guidance</h2>
            {nutrition ? (
              <div className="content-display">
                <div className="formatted-text" dangerouslySetInnerHTML={{ __html: nutrition.replace(/\n/g, '<br />').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </div>
            ) : (
              <button className="primary-btn" onClick={fetchNutritionGuidance} disabled={loading}>
                {loading ? 'Loading...' : 'Generate Nutrition Guidance'}
              </button>
            )}
          </div>
        )}

        {activeTab === 'behavior' && (
          <div className="content-tab">
            <h2>Behavior & Training Guide</h2>
            {behavior ? (
              <div className="content-display">
                <div className="formatted-text" dangerouslySetInnerHTML={{ __html: behavior.replace(/\n/g, '<br />').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </div>
            ) : (
              <button className="primary-btn" onClick={fetchBehaviorGuidance} disabled={loading}>
                {loading ? 'Loading...' : 'Generate Behavior Guidance'}
              </button>
            )}
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="chat-tab">
            <h2>Ask Me About Your Pet's Care</h2>
            <div className="chat-container">
              <div className="chat-messages">
                {chatMessages.length === 0 ? (
                  <div className="chat-welcome">
                    <p>Hi! I'm your pet care assistant. Ask me anything about {petData.petName || 'your pet'}'s care, health, behavior, or nutrition.</p>
                    <p style={{fontSize: '0.9rem', color: '#999', marginTop: '10px'}}>I have access to your pet's information and will provide personalized advice.</p>
                  </div>
                ) : (
                  chatMessages.map((msg, idx) => (
                    <div key={idx} className={`chat-message ${msg.type}`}>
                      <div className="message-content">
                        {msg.content}
                      </div>
                    </div>
                  ))
                )}
                {loading && (
                  <div className="chat-message assistant">
                    <div className="message-content typing">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                )}
              </div>
              <div className="chat-input-area">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                  placeholder="Ask about care, nutrition, behavior, health..."
                  disabled={loading}
                  className="chat-input"
                />
                <button
                  onClick={sendChatMessage}
                  disabled={loading || !chatInput.trim()}
                  className="chat-send-btn"
                >
                  {loading ? '⏳' : '✈️'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'image' && (
          <div className="image-tab">
            <h2>Pet Breed Detection & Health Analysis</h2>
            <div className="image-upload-section">
              <div className="upload-area">
                <input
                  type="file"
                  id="image-input"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={imageLoading}
                  className="file-input"
                />
                <label htmlFor="image-input" className="upload-label">
                  <div className="upload-icon">📸</div>
                  <p>Upload a photo of your pet</p>
                  <p className="upload-hint">Click or drag to upload (JPG, PNG)</p>
                </label>
              </div>

              {uploadedImage && (
                <div className="image-preview">
                  <h3>Pet Photo</h3>
                  <img src={uploadedImage} alt="Pet preview" className="preview-img" />
                </div>
              )}
            </div>

            {imageLoading && (
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Analyzing pet image...</p>
              </div>
            )}

            {imageAnalysis && (
              <div className="analysis-result">
                <h3>🎯 Analysis Results</h3>
                <div className="analysis-content">
                  <div className="formatted-text" dangerouslySetInnerHTML={{ __html: imageAnalysis.replace(/\n/g, '<br />').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'emergency' && (
          <div className="content-tab emergency-tab">
            <h2>Pet Emergency Checklist</h2>
            {emergencyChecklist ? (
              <div className="content-display">
                <div className="formatted-text" dangerouslySetInnerHTML={{ __html: emergencyChecklist.replace(/\n/g, '<br />').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </div>
            ) : (
              <button className="primary-btn" onClick={fetchEmergencyChecklist} disabled={loading}>
                {loading ? 'Loading...' : 'Load Emergency Checklist'}
              </button>
            )}
          </div>
        )}

        {activeTab === 'vets' && (
          <div className="vets-tab">
            <h2>Find Nearby Veterinarians</h2>
            <div className="vets-search-section">
              <p>Search for veterinary clinics in your area</p>
              <div className="vet-search-group">
                <input
                  type="text"
                  value={vetLocation}
                  onChange={(e) => setVetLocation(e.target.value)}
                  placeholder="e.g., New York, Los Angeles, Chicago"
                  className="vet-input"
                  onKeyPress={(e) => e.key === 'Enter' && findNearbyVets()}
                />
                <button className="search-vets-btn" onClick={findNearbyVets} disabled={vetsLoading}>
                  {vetsLoading ? '⏳ Searching...' : '🔍 Find Vets'}
                </button>
              </div>
              
              {vets.length > 0 && (
                <div className="vets-results">
                  <h3>Available Veterinary Clinics</h3>
                  {vets.map((vet, idx) => (
                    <div key={idx} className="vet-card">
                      <h4>{vet.name}</h4>
                      <div className="vet-detail">
                        <span className="label">📄 Address:</span>
                        <span>{vet.address}</span>
                      </div>
                      <div className="vet-detail">
                        <span className="label">📞 Phone:</span>
                        <span>{vet.phone}</span>
                      </div>
                      <div className="vet-detail">
                        <span className="label">🗓️ Hours:</span>
                        <span>{vet.hours}</span>
                      </div>
                      {vet.services && (
                        <div className="vet-detail">
                          <span className="label">🛋️ Services:</span>
                          <span>{vet.services.join(', ')}</span>
                        </div>
                      )}
                      {vet.rating && (
                        <div className="vet-detail">
                          <span className="label">⭐ Rating:</span>
                          <span>{vet.rating}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
