import api from './axios';

export const aiAPI = {
  /** Send a natural-language message to the grocery assistant */
  chat: async (message) => {
    const response = await api.post('/ai/chat', { message });
    return response.data.reply;
  },

  /** Generate a smart shopping list from a natural-language request */
  generateShoppingList: async (request) => {
    const response = await api.post('/ai/shopping-list', { request });
    return response.data; // { items, note, estimatedTotal }
  },

  /** Natural-language product search */
  naturalLanguageSearch: async (query) => {
    const response = await api.post('/ai/search', { query });
    return response.data; // array of products
  },

  /** Personalized product recommendations */
  getRecommendations: async () => {
    const response = await api.get('/ai/recommendations');
    return response.data; // array of products
  },
};
