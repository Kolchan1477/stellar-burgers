import { fetchIngredients, ingredientsReducer } from './ingredientsSlice';

describe('Редьюсер ingredients', () => {
  test('возвращает начальное состояние при неизвестном экшене', () => {
    expect(ingredientsReducer(undefined, { type: 'UNKNOWN' })).toEqual({
      ingredients: [],
      isLoading: false,
      error: null,
    });
  });

  test('обрабатывает экшен fetchIngredients.pending', () => {
    const state = ingredientsReducer(
      { ingredients: [], isLoading: false, error: 'error' },
      fetchIngredients.pending('request-id')
    );
    expect(state).toEqual({ ingredients: [], isLoading: true, error: null });
  });

  test('обрабатывает экшен fetchIngredients.fulfilled', () => {
    const ingredient = {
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
    const state = ingredientsReducer(
      { ingredients: [], isLoading: true, error: null },
      fetchIngredients.fulfilled([ingredient], 'request-id', undefined)
    );
    expect(state).toEqual({ ingredients: [ingredient], isLoading: false, error: null });
  });

  test('обрабатывает экшен fetchIngredients.rejected с сообщением ошибки', () => {
    const state = ingredientsReducer(
      { ingredients: [], isLoading: true, error: null },
      fetchIngredients.rejected(new Error('failed'), 'request-id')
    );
    expect(state).toEqual({ ingredients: [], isLoading: false, error: 'failed' });
  });

  test('использует запасное сообщение при fetchIngredients.rejected без сообщения', () => {
    const rejectedAction = {
      ...fetchIngredients.rejected(null, 'request-id'),
      error: { name: 'SerializedError' },
    };
    const state = ingredientsReducer(
      { ingredients: [], isLoading: true, error: null },
      rejectedAction
    );
    expect(state.error).toBe('Ошибка загрузки');
  });
});
