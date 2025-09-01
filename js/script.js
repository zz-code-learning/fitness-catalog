// 在脚本开始时一次性获取所有需要操作的DOM元素，提高性能。
const productListContainer = document.getElementById('product-list-container');
const productDetailContainer = document.getElementById('product-detail-container');

// 存储所有产品数据
let allProducts = [];

async function fetchProducts() {
    try {
        // 使用 fetch API 请求本地 JSON 文件
        const response = await fetch('products.json');
        
        if (!response.ok) {
            // 如果HTTP响应状态码不在200-299范围内，则抛出错误。
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const products = await response.json();
        
        return products;

    } catch (error) {
        console.error("无法获取产品数据:", error);
    }
}

function renderProductList(products) {
    // 每次渲染前清空列表容器，防止内容重复
    productListContainer.innerHTML = '';

    // 遍历产品数组中的每一个产品对象
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        
        // 存储产品的唯一ID
        card.dataset.id = product.id;

        // 使用模板字符串设置卡片的内部HTML结构
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="card-content">
                <h3>${product.name}</h3>
                <p class="price">¥${product.price.toFixed(2)}</p>
            </div>
        `;

        productListContainer.appendChild(card);
    });
}


// 在父容器上监听点击事件
productListContainer.addEventListener('click', (event) => {
    // 从实际被点击的元素 event.target 开始向上查找，直到找到一个匹配 '.product-card' 的祖先元素
    const card = event.target.closest('.product-card');

    // 从卡片的 data-id 属性中获取产品ID
    const productId = parseInt(card.dataset.id, 10);
    
    showProductDetail(productId);
});


function renderProductDetail(productId) {
    const product = allProducts.find(p => p.id === productId);

    // 没有找到对应的产品，直接返回
    if (!product) {
        console.error("未找到ID为", productId, "的产品");
        return;
    }

    productDetailContainer.innerHTML = ''; // 清空旧内容

    // 创建详情页的HTML内容
    const detailContent = document.createElement('div');
    detailContent.className = 'detail-content';

    // 动态生成详情页的HTML结构，并填充产品数据。
    // 使用 'N/A' 作为回退，确保即使某些规格数据缺失，页面也不会显示'undefined'。
    detailContent.innerHTML = `
        <div class="detail-left">
            <button id="back-to-list-btn">← 返回列表</button>
            <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="detail-right">
            <h2>${product.name}</h2>
            <p class="price">¥${product.price.toFixed(2)}</p>
            <p class="description">${product.description}</p>
            <div class="specs">
                <h3>产品规格</h3>
                <ul>
                    <li><strong>材质:</strong> ${product.details.material}</li>
                    <li><strong>重量:</strong> ${product.details.weight || 'N/A'}</li>
                    <li><strong>目标肌群:</strong> ${product.details.target_muscles || 'N/A'}</li>
                </ul>
            </div>
        </div>
    `;

    productDetailContainer.appendChild(detailContent);

    // 为新创建的“返回”按钮添加点击事件监听器
    const backButton = document.getElementById('back-to-list-btn');
    backButton.addEventListener('click', showProductList);
}


function showProductDetail(productId) {
    renderProductDetail(productId);

    productListContainer.classList.add('hidden');
    productDetailContainer.classList.remove('hidden');

    // 切换视图后自动滚动到页面顶部，提升用户体验
    window.scrollTo(0, 0);
}

function showProductList() {
    productListContainer.classList.remove('hidden');
    productDetailContainer.classList.add('hidden');
}

async function main() {
    const products = await fetchProducts();
    if (products) {
        allProducts = products; 
        renderProductList(allProducts);
    }
}

// 当DOM加载完毕后，执行主函数，启动整个应用程序。
main();