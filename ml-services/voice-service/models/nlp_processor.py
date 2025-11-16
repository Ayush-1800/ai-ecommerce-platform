import re
import logging

logger = logging.getLogger(__name__)

class NLPProcessor:
    def __init__(self):
        self.intents = {
            'filter_category': ['show', 'display', 'view', 'list', 'browse'],
            'search_product': ['search', 'find', 'look for', 'get', 'looking for'],
            'navigate_cart': ['cart', 'basket', 'shopping bag', 'shopping cart'],
            'recommend': ['recommend', 'suggest', 'what should', 'suggestions'],
            'filter_deals': ['deals', 'offers', 'discount', 'sale', 'promotion']
        }
        
        self.categories = {
            'electronics': ['electronics', 'electronic', 'tech', 'gadget', 'device', 'computer', 'phone', 'laptop'],
            'grocery': ['grocery', 'groceries', 'food', 'produce', 'fresh', 'vegetables', 'fruits'],
            'daily usage': ['daily', 'household', 'home', 'cleaning', 'personal care', 'toiletries']
        }
        
        self.product_keywords = [
            'laptop', 'phone', 'smartphone', 'tablet', 'computer', 'headphone', 'headphones',
            'speaker', 'camera', 'tv', 'television', 'mouse', 'keyboard',
            'milk', 'bread', 'egg', 'eggs', 'fruit', 'fruits', 'vegetable', 'vegetables', 'meat',
            'soap', 'shampoo', 'toothpaste', 'detergent', 'paper', 'towel', 'tissue'
        ]
    
    def process(self, command):
        """
        Process natural language command and extract intent
        """
        try:
            command = command.lower().strip()
            logger.info(f"Processing command: {command}")
            
            # Extract intent
            intent = self._extract_intent(command)
            logger.info(f"Detected intent: {intent}")
            
            # Extract entities
            category = self._extract_category(command)
            product_query = self._extract_product_query(command)
            
            logger.info(f"Category: {category}, Query: {product_query}")
            
            # Build response based on intent
            if intent == 'filter_category' and category:
                category_title = category.title()
                return {
                    'action': 'filter',
                    'category': category_title,
                    'message': f"Showing {category} products"
                }
            
            elif intent == 'search_product':
                query = product_query if product_query else self._extract_any_noun(command)
                if query:
                    return {
                        'action': 'search',
                        'query': query,
                        'message': f"Searching for '{query}'"
                    }
            
            elif intent == 'navigate_cart':
                return {
                    'action': 'navigate_cart',
                    'message': "Opening your cart"
                }
            
            elif intent == 'recommend':
                return {
                    'action': 'recommend',
                    'category': category.title() if category else None,
                    'message': "Showing personalized recommendations"
                }
            
            elif intent == 'filter_deals':
                return {
                    'action': 'filter_deals',
                    'message': "Showing current deals and offers"
                }
            
            # Default fallback
            return {
                'action': 'unknown',
                'message': "I didn't understand that. Try saying 'show electronics', 'search for laptops', or 'what's in my cart'"
            }
            
        except Exception as e:
            logger.error(f"Error in process: {str(e)}")
            return {
                'action': 'unknown',
                'message': "Sorry, I encountered an error. Please try again."
            }
    
    def _extract_intent(self, command):
        """Identify the user's intent"""
        for intent, keywords in self.intents.items():
            for keyword in keywords:
                if keyword in command:
                    return intent
        return 'search_product'  # Default intent
    
    def _extract_category(self, command):
        """Extract category from command"""
        for category, keywords in self.categories.items():
            for keyword in keywords:
                if keyword in command:
                    return category
        return None
    
    def _extract_product_query(self, command):
        """Extract product search query"""
        # Look for product keywords
        for keyword in self.product_keywords:
            if keyword in command:
                return keyword
        
        # If search/find command, extract words after it
        search_terms = ['search for', 'find', 'look for', 'looking for', 'get', 'show me']
        for term in search_terms:
            if term in command:
                parts = command.split(term)
                if len(parts) > 1:
                    query = parts[1].strip()
                    # Remove common stop words
                    query = re.sub(r'\b(for|me|a|an|the|some|please)\b', '', query)
                    query = query.strip()
                    if query:
                        return query
        
        return None
    
    def _extract_any_noun(self, command):
        """Extract any potential noun from command as last resort"""
        # Remove common words
        words = command.split()
        stop_words = {'show', 'me', 'the', 'a', 'an', 'for', 'some', 'please', 'can', 'you', 'i', 'want', 'to', 'see'}
        meaningful_words = [w for w in words if w not in stop_words and len(w) > 2]
        
        if meaningful_words:
            return ' '.join(meaningful_words[:2])  # Take first 2 meaningful words
        
        return None


# Test the processor
if __name__ == '__main__':
    processor = NLPProcessor()
    
    test_commands = [
        "show electronics",
        "search for laptops",
        "find smartphones",
        "show me grocery items",
        "what's in my cart",
        "recommend something",
        "show deals"
    ]
    
    print("Testing NLP Processor:")
    print("=" * 50)
    
    for cmd in test_commands:
        result = processor.process(cmd)
        print(f"\nCommand: {cmd}")
        print(f"Result: {result}")
        print("-" * 50)