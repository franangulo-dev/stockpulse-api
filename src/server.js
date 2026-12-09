import { PORT } from './config/config.js'
import { createApp } from './app.js'
import { UserModel } from './models/user-model.js'
import { MovementModel } from './models/movement-model.js'
import { ProductModel } from './models/product-model.js'
import { checkDbConnection } from './config/db.js'

await checkDbConnection()
const app = createApp({ userModel: UserModel, movementModel: MovementModel, productModel: ProductModel })

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`))
