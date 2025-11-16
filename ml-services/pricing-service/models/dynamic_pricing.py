import numpy as np

class DynamicPricingModel:
    def __init__(self):
        # Pricing factors weights
        self.demand_weight = 0.3
        self.inventory_weight = 0.25
        self.competition_weight = 0.15
        self.base_weight = 0.3
    
    def calculate_price(self, base_price, demand, inventory, competition):
        """
        Calculate dynamic price using multi-factor model
        
        Args:
            base_price: Original product price
            demand: Demand level (0-100)
            inventory: Current stock level
            competition: Competition intensity (0-100)
        
        Returns:
            float: Optimized price
        """
        # Normalize inputs
        demand_norm = demand / 100.0  # 0-1 range
        competition_norm = competition / 100.0  # 0-1 range
        
        # Demand factor: Higher demand = higher price
        demand_multiplier = 1 + (demand_norm - 0.5) * self.demand_weight
        
        # Inventory factor: Low stock = higher price, High stock = lower price
        if inventory < 10:
            inventory_multiplier = 1.2  # +20% for very low stock
        elif inventory < 50:
            inventory_multiplier = 1.0  # Normal price
        elif inventory < 100:
            inventory_multiplier = 0.95  # -5% discount
        else:
            inventory_multiplier = 0.9  # -10% discount for excess stock
        
        # Competition factor: High competition = lower price
        competition_multiplier = 1 - (competition_norm - 0.5) * self.competition_weight
        
        # Calculate final price
        dynamic_price = (
            base_price * 
            demand_multiplier * 
            inventory_multiplier * 
            competition_multiplier
        )
        
        # Ensure price doesn't go below 70% or above 150% of base price
        min_price = base_price * 0.7
        max_price = base_price * 1.5
        
        dynamic_price = max(min_price, min(max_price, dynamic_price))
        
        return dynamic_price
    
    def get_price_elasticity(self, base_price, current_price):
        """
        Calculate price elasticity
        """
        price_change_percent = ((current_price - base_price) / base_price) * 100
        return price_change_percent