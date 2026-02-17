import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I NEED TO UPGRADE ALL OF YOU Your other Inventor characters gain Resist +1. (Damage dealt to them is reduced by 1.) SHAPE THE FUTURE 2 — Look at the top card of your deck. Put it on either the top or the bottom of your deck.

export default class HiroHamadaTeamLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '154_AZS',
            internalName: 'hiro hamada_team leader',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I NEED TO UPGRADE ALL OF YOU] Your other Inventor characters gain Resist +1.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card !== context.source &&
                card.isCharacter() &&
                card.hasSomeSubtype(Subtype.Inventor),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 })
        });

        registrar.addActionAbility({
            title: '[SHAPE THE FUTURE] 2 <INK_COST> — Look at the top card of your deck. Put it on either the top or the bottom of your deck.',
            cost: AbilityHelper.costs.abilityActivationResourceCost(2),
            immediateEffect: AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => {
                const topCardOfDeck = context.player.getTopCardOfDeck();
                return {
                    target: topCardOfDeck,
                    perCardButtons: [
                        { text: 'Put on top', arg: 'top', immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }) },
                        { text: 'Put on bottom', arg: 'bottom', immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck() }
                    ]
                };
            })
        });
    }
}
