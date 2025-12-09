import axios from 'axios';

const API_BASE_URL = 'https://fakestoreapi.com';

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: {
    rate: number;
    count: number;
  };
}

// Get all products
export const getAllProducts = async (): Promise<Product[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products`);
    return response.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

// Get single product
export const getProduct = async (id: number): Promise<Product> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching product ${id}:`, error);
    throw error;
  }
};

// Get limited number of products
export const getLimitedProducts = async (limit: number = 5): Promise<Product[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products?limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching ${limit} products:`, error);
    throw error;
  }
};

// Get sorted products
export const getSortedProducts = async (sort: 'asc' | 'desc' = 'desc'): Promise<Product[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products?sort=${sort}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching sorted products:', error);
    throw error;
  }
};

// Get all categories
export const getCategories = async (): Promise<string[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products/categories`);
    return response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

// Get products by category
export const getProductsByCategory = async (category: string): Promise<Product[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products/category/${category}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching products in category ${category}:`, error);
    throw error;
  }
};

// Add new product
export const addProduct = async (product: Omit<Product, 'id'>): Promise<Product> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/products`, product);
    return response.data;
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
};

// Update product
export const updateProduct = async (id: number, product: Partial<Product>): Promise<Product> => {
  try {
    const response = await axios.put(`${API_BASE_URL}/products/${id}`, product);
    return response.data;
  } catch (error) {
    console.error(`Error updating product ${id}:`, error);
    throw error;
  }
};

// Delete product
export const deleteProduct = async (id: number): Promise<Product> => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/products/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting product ${id}:`, error);
    throw error;
  }
};
