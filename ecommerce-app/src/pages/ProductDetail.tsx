import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, LinkProps } from 'react-router-dom';
import { Button, Container, Row, Col, Card, Spinner, Alert, Badge, ButtonProps } from 'react-bootstrap';
import { getProduct, Product } from '../services/api';

type ButtonAsLinkProps = Omit<ButtonProps, 'as' | 'href'> & {
  to: string;
};

const ButtonLink: React.FC<ButtonAsLinkProps> = ({ to, children, ...props }) => {
  return (
    <Button as={Link as any} to={to} {...props}>
      {children}
    </Button>
  );
};

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        if (id) {
          const productData = await getProduct(parseInt(id));
          setProduct(productData);
        }
      } catch (err) {
        setError('Failed to load product. Please try again later.');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleBack = () => {
    navigate(-1); // Go back to previous page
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
        <Alert variant="danger">
          {error}
          <div className="mt-3">
            <Button variant="outline-primary" onClick={handleBack} className="me-2">
              Go Back
            </Button>
            <ButtonLink to="/products" variant="primary" className="me-2">
              View All Products
            </ButtonLink>
          </div>
        </Alert>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container className="my-5">
        <Alert variant="warning">
          Product not found.
          <div className="mt-3">
            <Button variant="outline-primary" onClick={handleBack} className="me-2">
              Go Back
            </Button>
            <ButtonLink to="/products" variant="primary" className="me-2">
              View All Products
            </ButtonLink>
          </div>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      <Button 
        variant="outline-secondary" 
        onClick={handleBack} 
        className="mb-4"
      >
        &larr; Back to Products
      </Button>

      <Card className="shadow-sm">
        <Row className="g-0">
          <Col md={6} className="p-4 d-flex align-items-center">
            <div className="w-100 text-center">
              <img 
                src={product.image} 
                alt={product.title} 
                className="img-fluid"
                style={{ maxHeight: '500px', width: 'auto' }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/500?text=Product+Image';
                }}
              />
            </div>
          </Col>
          
          <Col md={6}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <Badge bg="primary" className="mb-2">
                    {product.category.charAt(0).toUpperCase() + product.category.slice(1).toLowerCase()}
                  </Badge>
                  <Card.Title as="h2" className="mb-3">{product.title}</Card.Title>
                </div>
                <h3 className="text-primary mb-0">${product.price.toFixed(2)}</h3>
              </div>

              {product.rating && (
                <div className="mb-4">
                  <div className="d-flex align-items-center mb-1">
                    <div className="text-warning me-2">
                      {[...Array(5)].map((_, i) => (
                        <i 
                          key={i} 
                          className={`bi ${product.rating && product.rating.rate && i < Math.floor(product.rating.rate) ? 'bi-star-fill' : 'bi-star'}`}
                        ></i>
                      ))}
                    </div>
                    <span className="text-muted">
                      {product.rating?.rate} ({product.rating?.count || 0} reviews)
                    </span>
                  </div>
                </div>
              )}

              <Card.Text className="mb-4">
                {product.description}
              </Card.Text>

              <div className="d-flex gap-3 mt-5">
                <Button variant="primary" size="lg" className="flex-grow-1">
                  <i className="bi bi-cart-plus me-2"></i> Add to Cart
                </Button>
                <Button 
                  variant="outline-primary" 
                  size="lg"
                  onClick={() => navigate(`/products/edit/${product.id}`)}
                >
                  <i className="bi bi-pencil-square me-2"></i> Edit
                </Button>
              </div>

              <div className="mt-4 pt-4 border-top">
                <h5>Product Details</h5>
                <ul className="list-unstyled">
                  <li><strong>Product ID:</strong> {product.id}</li>
                  <li><strong>Category:</strong> {product.category}</li>
                  <li><strong>Price:</strong> ${product.price.toFixed(2)}</li>
                </ul>
              </div>
            </Card.Body>
          </Col>
        </Row>
      </Card>
    </Container>
  );
};

export default ProductDetail;
