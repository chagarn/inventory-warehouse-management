import { useEffect, useState } from 'react';
import api from '../services/api';

function Products() {

    const [products, setProducts] = useState([]);

    const fetchProducts = async () => {
        try {
            const response = await api.get('/products');

            setProducts(response.data);

        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    return (
        <div>
            <h1>Product Management</h1>

            <table border="1">
                <thead>
                    <tr>
                        <th>Code</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Unit</th>
                    </tr>
                </thead>

                <tbody>
                    {products.map((product) => (
                        <tr key={product.product_id}>
                            <td>{product.product_code}</td>
                            <td>{product.product_name}</td>
                            <td>{product.category_name}</td>
                            <td>{product.price}</td>
                            <td>{product.unit}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default Products;