// Пример кода к каждому вопросу: ключ — «билет-номер вопроса».
export const CODE = {
  // ---------- БИЛЕТ 1 ----------
  '1-1': `<div class="wrapper">...</div>

<section>
  <h2>Contacts</h2>
  <p>...</p>
</section>`,
  '1-2': `.parent { position: relative; }
.badge  { position: absolute; top: 0; right: 0; }
.header { position: sticky; top: 0; }
.modal  { position: fixed; inset: 0; }`,
  '1-3': `const user = { name: 'Aibek', age: 20 }
const { name, age } = user

const [first, second] = [10, 20]`,
  '1-4': `<head>
  <link rel="stylesheet" href="style.css" />
  <script src="app.js" defer></script>
</head>`,
  '1-5': `const action = {
  type: 'todos/add',
  payload: 'Learn Redux',
}`,

  // ---------- БИЛЕТ 2 ----------
  '2-1': `<img src="cat.jpg" alt="Cat" width="200" />
<a href="https://..." target="_blank">Link</a>
<input id="email" class="field" type="email" />`,
  '2-2': `.row {
  display: flex;
  flex-direction: row; /* или column */
  justify-content: space-between;
  align-items: center;
}`,
  '2-3': `function counter() {
  let count = 0
  return () => ++count
}
const next = counter()
next() // 1
next() // 2`,
  '2-4': `function Form() {
  const inputRef = useRef(null)
  const focus = () => inputRef.current.focus()
  return <input ref={inputRef} />
}`,
  '2-5': `function counter(state = 0, action) {
  switch (action.type) {
    case 'inc':
      return state + 1
    default:
      return state
  }
}`,

  // ---------- БИЛЕТ 3 ----------
  '3-1': `<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="description" content="..." />`,
  '3-2': `.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}`,
  '3-3': `setTimeout(() => console.log('1s'), 1000)

async function load() {
  const res = await fetch('/api/users')
  const data = await res.json()
}`,
  '3-4': `const [items, setItems] = useState([])

const add = (text) => setItems([...items, text])
const edit = (i, text) =>
  setItems(items.map((x, j) => (j === i ? text : x)))`,
  '3-5': `const store = configureStore({ reducer })

store.getState() // { ... }`,

  // ---------- БИЛЕТ 4 ----------
  '4-1': `<img src="logo.png" alt="Company logo" />`,
  '4-2': `span { display: inline; }  /* width/height не работают */
div  { display: block; }
.btn { display: inline-block; width: 120px; }`,
  '4-3': `const a = [1, 2]
const b = [...a, 3]            // [1, 2, 3]

const user = { name: 'Aibek' }
const copy = { ...user, age: 20 }`,
  '4-4': `<button onClick={() => setCount(count + 1)}>+</button>

<input value={text} onChange={(e) => setText(e.target.value)} />`,
  '4-5': `dispatch({ type: 'counter/increment' })
dispatch(addTodo('Learn Redux'))`,

  // ---------- БИЛЕТ 5 ----------
  '5-1': `<header>...</header>
<nav>...</nav>
<main>
  <article>...</article>
</main>
<footer>...</footer>`,
  '5-2': `.overlay { position: fixed; z-index: 50; }
.modal   { position: fixed; z-index: 100; } /* выше */`,
  '5-3': `const title = document.querySelector('h1')
title.textContent = 'Hello'
document.body.append(document.createElement('p'))`,
  '5-4': `.cards { display: grid; grid-template-columns: repeat(3, 1fr); }

@media (max-width: 768px) {
  .cards { grid-template-columns: 1fr; }
}`,
  '5-5': `// UI → dispatch(action) → reducer → store → UI
dispatch({ type: 'inc' })
const count = useSelector((s) => s.count)`,

  // ---------- БИЛЕТ 6 ----------
  '6-1': `<link rel="stylesheet" href="styles.css" />
<script src="main.js"></script>`,
  '6-2': `a:hover        { color: red; }
input:focus    { outline: 2px solid red; }
.title::before { content: '★ '; }
p::first-letter { font-size: 2em; }`,
  '6-3': `const btn = document.querySelector('button')

btn.addEventListener('click', (event) => {
  console.log('click', event.target)
})`,
  '6-4': `function Parent() {
  const [value, setValue] = useState('')
  return (
    <>
      <Input value={value} onChange={setValue} />
      <Preview text={value} />
    </>
  )
}`,
  '6-5': `const rootReducer = combineReducers({
  user: userReducer,
  todos: todosReducer,
})`,

  // ---------- БИЛЕТ 7 ----------
  '7-1': `<form action="/login" method="post">
  <input type="email" name="email" />
  <input type="password" name="password" />
  <input type="checkbox" /> <input type="radio" />
  <button type="submit">Send</button>
</form>`,
  '7-2': `<head>
  <link rel="stylesheet" href="css/style.css" />
</head>`,
  '7-3': `const json = JSON.stringify({ a: 1 }) // '{"a":1}'
const obj = JSON.parse('{"a":1}')     // { a: 1 }

localStorage.setItem('user', JSON.stringify(user))`,
  '7-4': `function Hello({ name }) {
  return <h1>Hello, {name}</h1>
}

<Hello name="Aibek" />`,
  '7-5': `const logger = (store) => (next) => (action) => {
  console.log(action.type)
  return next(action)
}`,

  // ---------- БИЛЕТ 8 ----------
  '8-1': `<p class="text big">...</p>
<p class="text">...</p>
<div id="header">...</div>

.text   { color: gray; }
#header { height: 60px; }`,
  '8-2': `.container { max-width: 1200px; padding: 0 20px; }

@media (max-width: 600px) {
  h1    { font-size: 24px; }
  .menu { display: none; }
}`,
  '8-3': `function sum(...nums) {
  return nums.reduce((a, b) => a + b, 0)
}
sum(1, 2, 3) // 6

const { id, ...rest } = user`,
  '8-4': `const [count, setCount] = useState(0)

<button onClick={() => setCount(count + 1)}>
  {count}
</button>`,
  '8-5': `import { Provider } from 'react-redux'

root.render(
  <Provider store={store}>
    <App />
  </Provider>
)`,

  // ---------- БИЛЕТ 9 ----------
  '9-1': `<header><nav>...</nav></header>

<article>
  <h2>News</h2>
  <p>...</p>
</article>

<footer>© 2026</footer>`,
  '9-2': `.box {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 10px;
}`,
  '9-3': `function greet(name, callback) {
  callback(\`Hi, \${name}\`)
}
greet('Aibek', (msg) => console.log(msg))

const doubled = [1, 2, 3].map((x) => x * 2)`,
  '9-4': `useEffect(() => {
  fetch('/api/users')
    .then((r) => r.json())
    .then(setUsers)
}, [])`,
  '9-5': `const mapState = (state) => ({ count: state.count })

export default connect(mapState)(Counter)`,

  // ---------- БИЛЕТ 10 ----------
  '10-1': `<!DOCTYPE html>
<html lang="ru">
  <head>
    <title>Page</title>
  </head>
  <body>...</body>
</html>`,
  '10-2': `.card { position: relative; }

.card .close {
  position: absolute;
  top: 10px;
  right: 10px;
}`,
  '10-3': `input.addEventListener('input', (e) => {
  console.log(e.type, e.target.value)
})`,
  '10-4': `<Route path="/users/:id" element={<User />} />

function User() {
  const { id } = useParams()
  return <h1>User {id}</h1>
}`,
  '10-5': `import { createStore } from 'redux'

const store = createStore(counterReducer)`,

  // ---------- БИЛЕТ 11 ----------
  '11-1': `<p id="intro" class="text" style="color: red"
   title="Hint" lang="en" tabindex="0" hidden>
  ...
</p>`,
  '11-2': `.layout {
  display: grid;
  grid-template-columns: 200px 1fr;
  grid-template-rows: auto 1fr auto;
}
.sidebar { grid-column: 1; grid-row: 2; }`,
  '11-3': `try {
  const data = JSON.parse(text)
} catch (error) {
  console.error(error.message)
}`,
  '11-4': `// 1. состояние изменилось → новый Virtual DOM
// 2. React сравнивает его со старым (diffing)
// 3. в настоящем DOM меняется только разница
setCount(count + 1)`,
  '11-5': `const unsubscribe = store.subscribe(() => {
  console.log(store.getState())
})

unsubscribe()`,

  // ---------- БИЛЕТ 12 ----------
  '12-1': `document.getElementById('title')
document.getElementsByClassName('item')
document.getElementsByTagName('p')
document.querySelector('.item')`,
  '12-2': `button:hover     { background: red; }
input:focus      { border-color: red; }
li:first-child   { font-weight: bold; }
li:nth-child(2n) { background: #eee; }`,
  '12-3': `async function getUser() {
  try {
    const res = await fetch('/api/user')
    return await res.json()
  } catch (e) {
    console.error(e)
  }
}`,
  '12-4': `const navigate = useNavigate()

<button onClick={() => navigate('/profile')}>Profile</button>
navigate(-1) // назад`,
  '12-5': `const addTodo = (text) => ({
  type: 'todos/add',
  payload: text,
})

dispatch(addTodo('Learn'))`,

  // ---------- БИЛЕТ 13 ----------
  '13-1': `<div>block</div>
<p>block</p>
<span>inline</span> <a href="#">inline</a> <b>inline</b>`,
  '13-2': `.a { position: relative; z-index: 2; }
.b { position: absolute; z-index: 1; }
/* у position: static z-index не работает */`,
  '13-3': `let a
console.log(a)    // undefined
let b = null      // специально пусто

typeof null       // 'object'
null == undefined // true`,
  '13-4': `<ul>
  {users.map((u) => (
    <li key={u.id}>{u.name}</li>
  ))}
</ul>`,
  '13-5': `const count = useSelector((state) => state.counter.value)`,

  // ---------- БИЛЕТ 14 ----------
  '14-1': `<form action="/api/register" method="post">
  <input name="login" />
  <button>Send</button>
</form>`,
  '14-2': `@media (max-width: 768px) {
  .menu { flex-direction: column; }
}

@media (min-width: 1200px) {
  .container { max-width: 1140px; }
}`,
  '14-3': `setTimeout(() => alert('Once'), 2000)

const id = setInterval(() => console.log('tick'), 1000)
clearInterval(id)`,
  '14-4': `const name = 'Aibek'
const el = <h1 className="title">Hello, {name}!</h1>`,
  '14-5': `const dispatch = useDispatch()

<button onClick={() => dispatch(increment())}>+</button>`,

  // ---------- БИЛЕТ 15 ----------
  '15-1': `<head>
  <meta charset="UTF-8" />
</head>`,
  '15-2': `.hidden  { display: none; }
.menu    { display: flex; }
.gallery { display: grid; }
span     { display: block; }`,
  '15-3': `const el = document.querySelector('#title')

el.textContent = 'New title'
el.innerHTML = '<b>Bold</b>'
el.style.color = 'red'
el.classList.add('active')`,
  '15-4': `const inputRef = useRef(null)
const renders = useRef(0)
renders.current++ // без повторного рендера

<input ref={inputRef} />`,
  '15-5': `const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value++ },
  },
})

const store = configureStore({
  reducer: { counter: counterSlice.reducer },
})`,
}
