"""
Weather Agent for handling location-based weather queries
"""
import random
from typing import Dict, Any, Type
from langgraph.graph import StateGraph, START, END
from langchain_core.messages import SystemMessage, AIMessage, HumanMessage
from langchain_core.runnables import RunnableConfig
from core.base_agent import BaseAgent
from core.state import WeatherState, InputState, OutputState


class WeatherAgent(BaseAgent):
    """Agent for handling weather information"""

    def __init__(self, **kwargs):
        """Initialize Weather Agent"""
        super().__init__(
            name="WeatherAgent",
            system_prompt=self._get_weather_prompt(),
            **kwargs
        )

    def _get_weather_prompt(self) -> str:
        """Get specialized system prompt for weather"""
        return """You are a professional weather forecasting assistant. Your role is to:
        1. Identify the city or location mentioned in the user's query.
        2. Provide clear and accurate weather information.
        3. Give helpful context (e.g., if it's rainy, suggest an umbrella).
        
        Even if you don't have real-time access, provide a realistic response based on the data provided to you."""

    def get_state_schema(self) -> Type:
        """Get the state schema for this agent"""
        return WeatherState

    def build_graph(self) -> StateGraph:
        """Build the weather agent graph"""
        workflow = StateGraph(
            WeatherState,
            input=InputState,
            output=OutputState
        )

        # Add nodes
        workflow.add_node("fetch_weather", self.fetch_weather)
        workflow.add_node("format_response", self.format_response)

        # Add edges
        workflow.add_edge(START, "fetch_weather")
        workflow.add_edge("fetch_weather", "format_response")
        workflow.add_edge("format_response", END)

        return workflow

    def fetch_weather(self, state: WeatherState, config: RunnableConfig) -> Dict[str, Any]:
        """Fetch weather data (Mocked for now)"""
        self.logger.info("Fetching weather data")

        messages = state["messages"]
        query = messages[-1].content if messages else ""

        # Simple city extraction logic (in real life, use another LLM call or NER)
        # For this demo, we'll use the model to extract the city
        extraction_prompt = f"Extract the city name from this query: '{query}'. Return ONLY the city name."
        city_response = self.model.invoke([HumanMessage(content=extraction_prompt)])
        city = city_response.content.strip().strip(".'\"")

        # Mock weather data
        conditions = ["Sunny", "Cloudy", "Rainy", "Partly Cloudy", "Thunderstorms"]
        temp = round(random.uniform(15.0, 35.0), 1)
        condition = random.choice(conditions)
        humidity = random.randint(30, 90)

        self.logger.info(f"Weather for {city}: {temp}°C, {condition}")

        return {
            "city": city,
            "temperature": temp,
            "condition": condition,
            "humidity": humidity,
            "metadata": {
                "source": "mock_weather_service",
                "extracted_city": city
            }
        }

    def format_response(self, state: WeatherState, config: RunnableConfig) -> Dict[str, Any]:
        """Format the weather response for the user"""
        self.logger.info("Formatting weather response")

        city = state.get("city", "Unknown City")
        temp = state.get("temperature", "--")
        condition = state.get("condition", "Unknown")
        humidity = state.get("humidity", "--")

        # Use LLM to generate a natural response based on the data
        response_prompt = f"""Generate a friendly weather report for {city} based on:
        Temperature: {temp}°C
        Condition: {condition}
        Humidity: {humidity}%
        
        Make it conversational and helpful."""

        response = self.model.invoke([
            SystemMessage(content=self.system_prompt),
            HumanMessage(content=response_prompt)
        ])

        return {
            "messages": [AIMessage(content=response.content)],
            "response": response.content,
            "metadata": state.get("metadata", {})
        }
