import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DamageCounterType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { CardTargetResolver } from '../../../core/ability/abilityTargets/CardTargetResolver';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MamaOdieSolitarySage extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '57_AZS',
            internalName: 'mama odie_solitary sage',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[GOT TO DO EVERYTHING AROUND HERE] Whenever you play a song, you may move up to 2 damage counters from chosen character to chosen opposing character.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isSong() && event.player === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    const targetResolver = new CardTargetResolver('damageTarget', {
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character,
                    });
                    return targetResolver.hasLegalTarget(context);
                },
                onTrue: AbilityHelper.immediateEffects.distributeHealingAmong({
                    amountToDistribute: 2,
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    maxTargets: 1,
                    canChooseNoTargets: true,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
            ifYouDo: (ifYouDoContext) => ({
                title: 'Move the damage counters to chosen opposing character.',
                thenCondition: () => (ifYouDoContext.events[0]?.totalDistributed ?? 0) > 0,
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damageCounter({
                        type: DamageCounterType.Move,
                        amount: ifYouDoContext.events[0]?.totalDistributed ?? 0,
                    }),
                },
            }),
        });
    }
}
