import { useState, useCallback, useRef } from 'react';
import { generateContent } from '../services/gemini';
import { AGENTS, PROMPT_TEMPLATES } from '../data/constants';

let cardIdCounter = 1;

function createCard(agentId, event) {
  return {
    id: `card_${cardIdCounter++}_${Date.now()}`,
    agentId,
    agent: AGENTS[agentId],
    eventId: event.id,
    eventTitle: event.title,
    eventDescription: event.description,
    teams: event.teams,
    over: event.over,
    priority: event.priority,
    status: 'TODO',
    content: '',
    createdAt: new Date(),
    processingAt: null,
    postedAt: null,
  };
}

export function useKanbanStore() {
  const [cards, setCards] = useState([]);
  const [apiKey, setApiKey] = useState(localStorage.getItem('cricboard_gemini_api_key') || '');
  const processingQueue = useRef(new Set());

  const updateCard = useCallback((cardId, updates) => {
    setCards(prev => prev.map(c => c.id === cardId ? { ...c, ...updates } : c));
  }, []);

  const removeCard = useCallback((cardId) => {
    setCards(prev => prev.filter(c => c.id !== cardId));
  }, []);

  const processCard = useCallback(async (card) => {
    if (processingQueue.current.has(card.id)) return;
    processingQueue.current.add(card.id);

    // Move to PROCESSING after short delay
    await new Promise(r => setTimeout(r, 600));
    updateCard(card.id, { status: 'PROCESSING', processingAt: new Date() });

    const prompt = PROMPT_TEMPLATES[card.agentId](card);

    // Stream content generation
    await generateContent(
      prompt,
      (partial) => {
        updateCard(card.id, { content: partial });
      },
      (final) => {
        updateCard(card.id, {
          content: final,
          status: 'POSTED',
          postedAt: new Date(),
        });
        processingQueue.current.delete(card.id);
      }
    );
  }, [updateCard]);

  const triggerEvent = useCallback((event) => {
    const newCards = event.agents.map(agentId => createCard(agentId, event));

    setCards(prev => [...newCards, ...prev]);

    // Stagger processing starts
    newCards.forEach((card, i) => {
      setTimeout(() => {
        processCard(card);
      }, i * 400);
    });

    return newCards;
  }, [processCard]);

  const regenerateCard = useCallback((card) => {
    // Skip if already processing
    if (processingQueue.current.has(card.id)) return;
    // Reset the card to TODO and clear content
    updateCard(card.id, {
      status: 'TODO',
      content: '',
      processingAt: null,
      postedAt: null,
    });
    // Re-process after a short delay
    setTimeout(() => processCard({ ...card, status: 'TODO', content: '' }), 400);
  }, [updateCard, processCard]);

  const clearAll = useCallback(() => {
    setCards([]);
    processingQueue.current.clear();
  }, []);

  const getColumnCards = useCallback((status) => {
    return cards.filter(c => c.status === status);
  }, [cards]);

  return {
    cards,
    apiKey,
    setApiKey,
    triggerEvent,
    removeCard,
    regenerateCard,
    clearAll,
    getColumnCards,
  };
}
