export const isLastTourSight = game => {
    const last = Array.isArray(game.step_numbers) ? game.step_numbers.at(-1) : game.levels
    return Number(game.format_id) === 2 && !Number(game.is_level)
        && Number(game.step) > 0 && Number(game.step) === Number(last)
}
