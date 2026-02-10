import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, GainLoreType, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar, ICharacterCard } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: JOSTLING FOR POWER King and Queen characters can't quest. GROWING INFLUENCE At the start of your turn, if an opponent has 2 or more ready characters in play, gain 2 lore.

export default class HansBrazenManipulator extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '117_WHI',
            internalName: 'hans_brazen manipulator',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[JOSTLING FOR POWER] King and Queen characters can\'t quest.',
            matchTarget: (card) =>
                card.isCharacter() &&
                (card.hasSomeSubtype(Subtype.King) || card.hasSomeSubtype(Subtype.Queen)),
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.Quest
            })
        });

        registrar.addTriggeredAbility({
            title: '[GROWING INFLUENCE] At the start of your turn, if an opponent has 2 or more ready characters in play, gain 2 lore.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => {
                    const opponent = context.player.opponent;
                    const readyCharacters = opponent.getPlayCharacters({ condition: (card) => !(card as ICharacterCard).exerted });
                    return readyCharacters.length >= 2;
                },
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
