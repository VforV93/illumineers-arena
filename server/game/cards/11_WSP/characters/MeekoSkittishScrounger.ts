import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MeekoSkittishScrounger extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '46_WSP',
            internalName: 'meeko_skittish scrounger'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[BOTTOMLESS PIT] At the end of your turn, if this character is exerted, choose and discard a card or banish him.',
            when: {
                onRoundEnded: (event, context) => {
                    return context.game.actionPhaseActivePlayer === context.source.owner && context.source.exerted;
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects((context) => ({
                amountOfChoices: 1,
                choices: () => (
                    {
                        ['Choose and discard a card']: AbilityHelper.immediateEffects.discardCardsFromOwnHand({ amount: 1, target: context.player }),
                        ['Banish him']: AbilityHelper.immediateEffects.defeat()
                    }
                )
            }))
        });
    }
}
