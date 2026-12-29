import {
  addIngredient,
  clearConstructor,
  constructorReducer,
  moveDown,
  moveUp,
  removeIngredient,
} from './constructorSlice';

const bun = {
  _id: 'bun-1',
  name: 'Bun',
  type: 'bun',
  proteins: 1,
  fat: 1,
  carbohydrates: 1,
  calories: 1,
  price: 10,
  image: '',
  image_large: '',
  image_mobile: '',
};

const main = { ...bun, _id: 'main-1', name: 'Main', type: 'main', price: 20 };

describe('Редьюсер burgerConstructor', () => {
  test('возвращает начальное состояние при неизвестном экшене', () => {
    expect(constructorReducer(undefined, { type: 'UNKNOWN' })).toEqual({
      bun: null,
      ingredients: [],
    });
  });

  test('обрабатывает экшен addIngredient для булки', () => {
    const state = constructorReducer(undefined, addIngredient(bun));
    expect(state.bun).toMatchObject(bun);
  });

  test('обрабатывает экшен addIngredient для начинки', () => {
    const state = constructorReducer(undefined, addIngredient(main));
    expect(state.ingredients).toHaveLength(1);
    expect(state.ingredients[0]).toMatchObject(main);
  });

  test('обрабатывает экшен removeIngredient', () => {
    const withIngredient = constructorReducer(undefined, addIngredient(main));
    const id = withIngredient.ingredients[0].id;
    const state = constructorReducer(withIngredient, removeIngredient(id));
    expect(state.ingredients).toEqual([]);
  });

  test('обрабатывает экшен moveUp', () => {
    const state = constructorReducer(
      {
        bun: null,
        ingredients: [
          { ...main, id: '1' },
          { ...main, _id: 'main-2', id: '2' },
        ],
      },
      moveUp(1)
    );
    expect(state.ingredients.map((item) => item.id)).toEqual(['2', '1']);
  });

  test('обрабатывает экшен moveDown', () => {
    const state = constructorReducer(
      {
        bun: null,
        ingredients: [
          { ...main, id: '1' },
          { ...main, _id: 'main-2', id: '2' },
        ],
      },
      moveDown(0)
    );
    expect(state.ingredients.map((item) => item.id)).toEqual(['2', '1']);
  });

  test('обрабатывает экшен clearConstructor', () => {
    let state = constructorReducer(undefined, addIngredient(bun));
    state = constructorReducer(state, addIngredient(main));
    state = constructorReducer(state, clearConstructor());
    expect(state).toEqual({ bun: null, ingredients: [] });
  });
});
