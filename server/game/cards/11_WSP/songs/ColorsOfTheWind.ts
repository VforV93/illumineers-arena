import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class ColorsOfTheWind extends SongCard {
    protected override getImplementationId () {
        return {
            id: '64_WSP',
            internalName: 'colors of the wind',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Each player reveals the top card of their deck. Draw a card for each different ink type of cards revealed this way.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const yourTopCard = context.player.getTopCardOfDeck();
                const opponentTopCard = context.player.opponent.getTopCardOfDeck();
                const distinctInkColors = new Set([
                    ...(yourTopCard?.inkColors ?? []),
                    ...(opponentTopCard?.inkColors ?? [])
                ]);
                return [
                    AbilityHelper.immediateEffects.reveal({
                        target: yourTopCard,
                        useDisplayPrompt: true,
                        activePromptTitle: `${context.source.owner.name} reveals the top card of their deck`,
                    }),
                    AbilityHelper.immediateEffects.reveal({
                        target: opponentTopCard,
                        useDisplayPrompt: true,
                        activePromptTitle: `${context.source.owner.opponent.name} reveals the top card of their deck`,
                    }),
                    AbilityHelper.immediateEffects.draw({ amount: distinctInkColors.size })
                ];
            })
        });
    }
}