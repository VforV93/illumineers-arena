import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, Subtype } from '../../../core/Constants';

export default class DarkwingDuckCoolUnderPressure extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '192_WSP',
            internalName: 'darkwing duck_cool under pressure',
        };
    }


    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TAKE THAT!] During your turn, whenever an item is banished, you may pay 1 to deal 2 damage to chosen character.',
            when: {
                onCardBanished: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer && event.card.isItem()
            },
            optional: true,
            cost: AbilityHelper.costs.abilityActivationResourceCost(1),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
            }
        });

        registrar.addConstantAbility({
            title: '[EVILDOERS BEWARE!] This character can challenge ready Villain characters.',
            ongoingEffect: AbilityHelper.ongoingEffects.canAttackReadyCharacters(Subtype.Villain)
        });
    }
}