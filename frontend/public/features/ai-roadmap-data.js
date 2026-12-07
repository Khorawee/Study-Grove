export const roadmapMonths=[
 {
   phase:'Foundation',
   title:'Python & Foundation',
   focus:'Python, Mathematics, Algorithms',
   goal:'เขียนโปรแกรมด้วยตัวเอง',
   weeks:[
     'Python Syntax, Variables, Conditions, Loops',
     'Functions, Collections, OOP, Debugging',
     'Data Structures, Algorithms, Big O, Git',
     'NumPy, Linear Algebra, Calculus, Probability'
   ],
   projects:[
     {title:'Python Algorithm Library'},
     {title:'Matrix Calculator'},
     {title:'Gradient Descent Simulator'}
   ]
 },
 {
   phase:'Machine Learning',
   title:'Machine Learning & Data Science',
   focus:'Data Science, ML, Optimization',
   goal:'สร้าง ML Algorithm เอง',
   weeks:[
     'Pandas, SQL, EDA, Statistics',
     'Linear Regression และ KNN จาก Scratch',
     'Logistic Regression และ Decision Tree เบื้องต้น',
     'Evaluation, Cross-validation และเปรียบเทียบกับ Scikit-learn'
   ],
   projects:[{
     title:'Mini Machine Learning Library',
     brief:'เขียน Linear Regression และ KNN ด้วย NumPy แล้วเทียบกับ Scikit-learn โดยใช้ข้อมูล การแบ่งชุด และตัวชี้วัดเดียวกันสำหรับแต่ละโมเดล'
   }],
   note:'หัวข้อเสริมเมื่อมีเวลา: Random Forest, SVM, Clustering และ PCA'
 },
 {
   phase:'Deep Learning & Advanced AI',
   title:'Deep Learning & Advanced AI',
   focus:'PyTorch, Neural Network, NLP, Transformer',
   goal:'สร้าง Neural Network และ Mini Transformer',
   weeks:[
     'Neural Network, Forward, Backpropagation',
     'PyTorch, Optimizer, Loss Function, Regularization',
     'Tokenizer, Embedding และ Self-attention',
     'ประกอบ Mini Transformer และทดสอบการทำนายโทเคนถัดไป'
   ],
   projects:[
     {title:'Neural Network From Scratch'},
     {title:'Custom Optimizer'},
     {title:'Image Classification'},
     {title:'Mini Transformer'}
   ],
   note:'งานหลักคือ Neural Network From Scratch และ Mini Transformer ส่วน Custom Optimizer, CNN/RNN และ Image Classification เป็นงานเสริม'
 },
 {
   phase:'LLM & Efficient AI',
   title:'LLM, Rust & AI Research',
   focus:'Local AI, Optimization, Research',
   goal:'สร้าง Mini LLM และทดลองอัลกอริทึม',
   weeks:[
     'ต่อยอด Mini Transformer เป็น Mini Language Model',
     'ฝึกโมเดลและสร้างข้อความบนเครื่อง จากนั้นบันทึกผลตัวตั้งต้น',
     'เลือกการทดลองหนึ่งแบบ เช่น ลดขนาด Embedding หรือจำนวนพารามิเตอร์',
     'Algorithm Experiment, Benchmarking, Research Report'
   ],
   final:true,
   projects:[{
     title:'Mini Language Model',
     brief:'ฝึกโมเดลตัวตั้งต้นให้สร้างข้อความได้ แล้วเปลี่ยนเพียงอย่างเดียว เช่น ลดขนาด Embedding ใช้ชุดข้อมูล การแบ่งชุด และงบฝึกเดียวกัน จากนั้นวัดจำนวน Parameters, validation loss และเวลา inference บนเครื่องและการตั้งค่าเดียวกัน'
   }],
   note:'หัวข้อเสริมเมื่อทำโปรเจกต์หลักทัน: Rust พื้นฐาน, Fine-tuning, RAG, AI Agents, Quantization, Parameter Sharing และ Efficient Attention'
 }
];

export const starterWeeks=[
 {
   title:'AI Roadmap Week 1 · พื้นฐาน Python',
   checks:[
     'เขียนโปรแกรมรับข้อความและตัวเลข แล้วแสดงผลที่ตรวจได้ด้วยตัวอย่าง 3 กรณี',
     'ใช้ if/elif/else แบ่งผลตามเงื่อนไข และทดสอบค่าที่อยู่ตรงขอบเงื่อนไข',
     'ใช้ for loop หาผลรวมและจำนวนเลขคู่ใน list พร้อมทดสอบ list ว่าง',
     'ใช้ while loop รับข้อมูลซ้ำจนถูกต้อง แล้วทดลองทั้งอินพุตผิดและถูก',
     'เขียนโปรแกรมสรุปคะแนนอย่างง่าย และอธิบายทีละขั้นโดยไม่เปิดตัวอย่าง'
   ]
 },
 {
   title:'AI Roadmap Week 2 · ฟังก์ชันและ Matrix Calculator',
   checks:[
     'แยกโปรแกรมสรุปคะแนนเป็นฟังก์ชันที่รับข้อมูลและคืนค่า พร้อมทดสอบแต่ละฟังก์ชัน',
     'ใช้ list เก็บข้อมูลและ dict นับความถี่ โดยตรวจผลกับตัวอย่างที่คำนวณมือ',
     'เขียนฟังก์ชันบวกเมทริกซ์และทดสอบผลลัพธ์กับเมทริกซ์ 2×2',
     'ตรวจเมทริกซ์ว่าง แถวที่ยาวไม่เท่ากัน และคู่เมทริกซ์ที่ขนาดต่างกัน',
     'ย้ายฟังก์ชันไปไว้ในคลาส Matrix Calculator แล้วแก้บั๊กหนึ่งกรณีพร้อมบันทึกสาเหตุ'
   ]
 }
];
