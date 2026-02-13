import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MirabelMadrigalCuriousChild extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '10_JAF',
            internalName: 'mirabel madrigal_curious child',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[YOU ARE A WONDER] When you play this character, you may reveal a song card in your hand to gain 1 lore.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.revealAndSelectCard((context) => ({
                target: context.player.hand,
                activePromptTitle: 'Choose a song card to reveal',
                maxCards: 1,
                canChooseFewer: true,
                cardCondition: (card) => card.isSong(),
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.reveal({
                        useDisplayPrompt: true,
                        promptedPlayer: RelativePlayer.Opponent,
                        activePromptTitle: 'Your opponent revealed this card'
                    }),
                    AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other, target: context.source.owner })
                ])
            }))
        });
    }
}
