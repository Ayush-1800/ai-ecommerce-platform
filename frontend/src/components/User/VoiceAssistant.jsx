import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import voiceService from '../../services/voiceService';
import api from '../../services/api';

const VoiceAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if speech recognition is supported
    if (!voiceService.isSupported()) {
      setError('Voice recognition is not supported in your browser');
    }
  }, []);

  const handleStartListening = () => {
    setError('');
    setTranscript('');
    setResponse('');
    setIsListening(true);

    voiceService.startListening(
      (result) => {
        setTranscript(result);
        setIsListening(false);
        processVoiceCommand(result);
      },
      (err) => {
        setError('Error: ' + err);
        setIsListening(false);
      }
    );
  };

  const handleStopListening = () => {
    voiceService.stopListening();
    setIsListening(false);
  };

  const processVoiceCommand = async (command) => {
    setProcessing(true);
    try {
      const result = await api.post('/ml/voice', { command });
      const { action, category, query, message } = result.data;

      setResponse(message || 'Processing your request...');

      // Execute the action
      setTimeout(() => {
        switch (action) {
          case 'filter':
            navigate(`/?category=${category}`);
            setResponse(`Showing ${category} products`);
            break;
          case 'search':
            navigate(`/search?q=${query}`);
            setResponse(`Searching for "${query}"`);
            break;
          case 'navigate_cart':
            navigate('/cart');
            setResponse('Opening your cart');
            break;
          case 'recommend':
            navigate('/');
            setResponse('Showing personalized recommendations');
            break;
          default:
            setResponse(message || "I didn't understand that command. Try saying 'show electronics' or 'search for laptops'");
        }
      }, 500);

    } catch (err) {
      setError('Failed to process command');
    } finally {
      setProcessing(false);
    }
  };

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-110 z-50"
        title="Voice Assistant"
      >
        <Mic className="h-6 w-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 bg-white rounded-lg shadow-2xl z-50 border border-gray-200">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 rounded-t-lg flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Mic className="h-5 w-5" />
          <span className="font-semibold">Voice Assistant</span>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="hover:bg-blue-700 p-1 rounded transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Status */}
        <div className="text-center">
          {isListening ? (
            <div className="space-y-2">
              <div className="w-16 h-16 mx-auto bg-red-500 rounded-full flex items-center justify-center animate-pulse">
                <Mic className="h-8 w-8 text-white" />
              </div>
              <p className="text-sm font-medium text-gray-700">Listening...</p>
            </div>
          ) : processing ? (
            <div className="space-y-2">
              <div className="w-16 h-16 mx-auto bg-blue-500 rounded-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              </div>
              <p className="text-sm font-medium text-gray-700">Processing...</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="w-16 h-16 mx-auto bg-gray-200 rounded-full flex items-center justify-center">
                <Mic className="h-8 w-8 text-gray-600" />
              </div>
              <p className="text-sm font-medium text-gray-700">Ready to listen</p>
            </div>
          )}
        </div>

        {/* Transcript */}
        {transcript && (
          <div className="bg-gray-100 p-3 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">You said:</p>
            <p className="text-gray-900">{transcript}</p>
          </div>
        )}

        {/* Response */}
        {response && (
          <div className="bg-blue-50 p-3 rounded-lg">
            <div className="flex items-start space-x-2">
              <Volume2 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-1">Assistant:</p>
                <p className="text-gray-900">{response}</p>
              </div>
              <button
                onClick={() => speak(response)}
                className="text-blue-600 hover:text-blue-700 p-1"
                title="Speak response"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Controls */}
        <div className="flex space-x-2">
          {isListening ? (
            <button
              onClick={handleStopListening}
              className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
            >
              <MicOff className="h-5 w-5" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              onClick={handleStartListening}
              disabled={processing || !voiceService.isSupported()}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Mic className="h-5 w-5" />
              <span>Start Listening</span>
            </button>
          )}
        </div>

        {/* Help Text */}
        <div className="text-xs text-gray-500 space-y-1">
          <p className="font-medium">Try saying:</p>
          <ul className="list-disc list-inside space-y-0.5 ml-2">
            <li>"Show me electronics"</li>
            <li>"Search for laptops"</li>
            <li>"Show grocery items"</li>
            <li>"What's in my cart?"</li>
            <li>"Recommend something"</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;