import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner, Alert, Carousel } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { getLimitedProducts, getCategories, Product } from '../services/api';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Get 3 featured products and all categories
        const [products, categoriesData] = await Promise.all([
          getLimitedProducts(3),
          getCategories()
        ]);
        setFeaturedProducts(products);
        setCategories(categoriesData);
      } catch (err) {
        setError('Failed to load featured content. Please try again later.');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
    <div className="home-page">
      {/* Featured Products */}
      <section className="py-5 bg-light">
        <Container>
          <h2 className="text-center mb-4">Featured Products</h2>
          <Row className="g-4">
            {featuredProducts.map(product => (
              <Col key={product.id} md={4}>
                <Card className="h-100 shadow-sm">
                  <div style={{ height: '200px', overflow: 'hidden' }}>
                    <Card.Img 
                      variant="top" 
                      src={product.image} 
                      alt={product.title}
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'contain',
                        padding: '1rem'
                      }} 
                    />
                  </div>
                  <Card.Body className="text-center">
                    <Card.Title>{product.title}</Card.Title>
                    <Card.Text className="text-muted">
                      ${product.price.toFixed(2)}
                    </Card.Text>
                    <div className="d-flex justify-content-between align-items-center">
                      <Link 
                        to={`/products/${product.id}`} 
                        className="btn btn-sm btn-outline-primary"
                      >
                        View Details
                      </Link>
                      <span className="badge bg-secondary">
                        {product.category}
                      </span>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Categories */}
      <section className="py-5">
        <Container>
          <h2 className="text-center mb-4">Shop by Category</h2>
          <Row className="g-4">
            {categories.map((category, index) => (
              <Col key={category} md={3} sm={6}>
                <Card className="h-100 shadow-sm">
                  <Card.Body className="text-center">
                    <Card.Title>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Card.Title>
                    <Link 
                      to={`/products?category=${category}`} 
                      className="btn btn-sm btn-outline-primary"
                    >
                      Browse {category}
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Call to Action */}
      <section className="bg-dark text-white py-5">
        <Container className="text-center">
          <h2>Ready to Start Shopping?</h2>
          <p className="lead mb-4">Join thousands of satisfied customers today!</p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/signup" className="btn btn-light btn-lg">
              Sign Up Now
            </Link>
            <Link to="/products" className="btn btn-outline-light btn-lg">
              Browse All Products
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default Home;
