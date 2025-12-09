import React, { useState, useEffect } from 'react';
import { 
  Table, Button, Container, Form, 
  Row, Col, Modal, Spinner, Alert, Badge 
} from 'react-bootstrap';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { 
  getAllProducts, 
  getProductsByCategory, 
  getCategories, 
  deleteProduct,
  Product
} from '../services/api';

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Fetch products and categories from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const category = searchParams.get('category');
        
        const [productsData, categoriesData] = await Promise.all([
          category 
            ? getProductsByCategory(category) 
            : getAllProducts(),
          getCategories()
        ]);
        
        setProducts(productsData);
        setFilteredProducts(productsData);
        setCategories(categoriesData);
        
        if (category) {
          setSelectedCategory(category);
        }
        
      } catch (err) {
        setError('Failed to load products. Please try again later.');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
      navigate('/login');
    } else {
      fetchData();
    }
  }, [navigate, searchParams]);

  // Filter products based on search term and category
  useEffect(() => {
    let result = [...products];
    
    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((product: Product) =>
        product.title.toLowerCase().includes(term) ||
        (product.description && product.description.toLowerCase().includes(term))
      );
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter((product: Product) => 
        product.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }
    
    setFilteredProducts(result);
  }, [searchTerm, selectedCategory, products]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
  };

  const handleView = (product: Product) => {
    setSelectedProduct(product);
    setShowViewModal(true);
  };

  const handleUpdate = (product: Product) => {
    navigate(`/products/edit/${product.id}`, { state: { product } });
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        const updatedProducts = products.filter(product => product.id !== id);
        setProducts(updatedProducts);
        setFilteredProducts(updatedProducts);
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product. Please try again.');
      }
    }
  };

  const handleAddProduct = () => {
    navigate('/products/add');
  };

  if (loading) {
    return (
      <Container className="text-center my-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="my-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Products</h2>
        <Button variant="primary" onClick={handleAddProduct}>
          Add New Product
        </Button>
      </div>
      
      {/* Search and Filter */}
      <Row className="mb-4 g-3">
        <Col md={6}>
          <Form.Control
            type="text"
            placeholder="Search products by name or description..."
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          />
        </Col>
        <Col md={4}>
          <Form.Select 
            value={selectedCategory} 
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedCategory(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1).toLowerCase()}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {/* Products Table */}
      {filteredProducts.length > 0 ? (
        <div className="table-responsive">
          <Table striped bordered hover className="align-middle">
            <thead className="table-dark">
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Price</th>
                <th>Category</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => (
                <tr key={product.id}>
                  <td className="text-center">
                    <img 
                      src={product.image} 
                      alt={product.title} 
                      style={{ width: '50px', height: '50px', objectFit: 'contain' }}
                    />
                  </td>
                  <td>
                    <div className="fw-bold">{product.title}</div>
                    <small className="text-muted">
                      {product.description?.substring(0, 50)}...
                    </small>
                  </td>
                  <td className="fw-bold">${product.price.toFixed(2)}</td>
                  <td>
                    <Badge bg="secondary">
                      {product.category.charAt(0).toUpperCase() + product.category.slice(1).toLowerCase()}
                    </Badge>
                  </td>
                  <td style={{ minWidth: '200px' }}>
                    <div className="d-flex gap-2">
                      <Button
                        variant="outline-info"
                        size="sm"
                        onClick={() => handleView(product)}
                        title="View details"
                      >
                        <i className="bi bi-eye"></i>
                      </Button>
                      <Button
                        variant="outline-warning"
                        size="sm"
                        onClick={() => handleUpdate(product)}
                        title="Edit product"
                      >
                        <i className="bi bi-pencil"></i>
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDelete(product.id)}
                        title="Delete product"
                      >
                        <i className="bi bi-trash"></i>
                      </Button>
                      <Link 
                        to={`/products/${product.id}`}
                        className="btn btn-outline-primary btn-sm"
                        title="View full details"
                      >
                        <i className="bi bi-box-arrow-up-right"></i>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : (
        <Alert variant="info">
          No products found. Try adjusting your search or category filter.
        </Alert>
      )}

      {/* View Product Modal */}
      <Modal 
        show={showViewModal} 
        onHide={() => setShowViewModal(false)}
        size="lg"
      >
        <Modal.Header closeButton className="bg-light">
          <Modal.Title className="fw-bold">
            {selectedProduct?.title}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedProduct && (
            <Row>
              <Col md={6}>
                <div className="text-center mb-4">
                  <img 
                    src={selectedProduct.image} 
                    alt={selectedProduct.title}
                    className="img-fluid rounded"
                    style={{ maxHeight: '300px' }}
                  />
                </div>
              </Col>
              <Col md={6}>
                <h4 className="mb-3">${selectedProduct.price.toFixed(2)}</h4>
                
                <div className="mb-3">
                  <span className="badge bg-primary">
                    {selectedProduct.category.charAt(0).toUpperCase() + 
                     selectedProduct.category.slice(1).toLowerCase()}
                  </span>
                </div>
                
                <h5>Description</h5>
                <p className="text-muted">{selectedProduct.description}</p>
                
                <div className="mt-4">
                  <h6>Product Details</h6>
                  <ul className="list-unstyled">
                    <li><strong>Product ID:</strong> {selectedProduct.id}</li>
                    <li><strong>Rating:</strong> 
                      {selectedProduct.rating ? (
                        <span>
                          {selectedProduct.rating.rate} 
                          <small className="text-muted">
                            ({selectedProduct.rating.count} reviews)
                          </small>
                        </span>
                      ) : 'N/A'}
                    </li>
                  </ul>
                </div>
                
                <div className="d-grid gap-2 mt-4">
                  <Button variant="primary" size="lg">
                    Add to Cart
                  </Button>
                  <Button 
                    variant="outline-secondary"
                    onClick={() => handleUpdate(selectedProduct)}
                  >
                    Edit Product
                  </Button>
                </div>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowViewModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Products;
