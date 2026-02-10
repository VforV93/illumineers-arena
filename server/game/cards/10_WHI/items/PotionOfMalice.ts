import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, DamageCounterType, KeywordName, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class PotionOfMalice extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '98_WHI',
            internalName: 'potion of malice',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SUPPRESSED ANGER] <EXERT>, 1 <INK_COST> — Put 1 damage counter on chosen character.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1)
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.damageCounter({
                    type: DamageCounterType.Add,
                    amount: 1
                })
            }
        });

        registrar.addActionAbility({
            title: '[MINDLESS RAGE] <EXERT>, Banish this item — Each opposing damaged character gains Reckless until the start of your next turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.defeatSelf()
            ],
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.source.owner.opponent
                    .getPlayCharacters()
                    .filter((card) => card.isCharacter() && card.damage > 0),
                targetPlayer: context.source.owner,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless })
            }))
        });
    }
}
