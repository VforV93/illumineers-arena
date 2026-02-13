import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class GoofyGroundbreakingChef extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '4_JAF',
            internalName: 'goofy_groundbreaking chef',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[PLENTY TO GO AROUND] At the end of your turn, you may remove up to 1 damage from each of your other characters. Ready each character you removed damage from this way.',
            when: {
                onRoundEnded: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => {
                const damagedCharacters = context.source.owner.getPlayCharacters().filter((card) => card.damage > 0 && card.uuid !== context.source.uuid);
                const damagedCharacterCount = damagedCharacters.length;
                return {
                    amountToDistribute: damagedCharacterCount,
                    maxPerTarget: 1,
                    canDistributeLess: true,
                    canChooseNoTargets: true,
                    controller: RelativePlayer.Self,
                    cardTypeFilter: CardType.Character,
                    cardCondition: (card) => card.owner === context.source.owner && card.isCharacter() && card.damage > 0 && card.uuid !== context.source.uuid,
                    isRemoving: true,
                    maxTargets: damagedCharacterCount
                };
            }),
            ifYouDo: (ifYouDoContext) => {
                const healedEvents = (ifYouDoContext.events ?? []).filter(
                    (e) => e.name === EventName.OnDamageHealed && e.isResolvedOrReplacementResolved
                );
                const healedCards = healedEvents.map((e) => e.card).filter(Boolean);
                return {
                    title: 'Ready each character you removed damage from this way.',
                    thenCondition: () => healedCards.length > 0,
                    immediateEffect: AbilityHelper.immediateEffects.ready(() => ({
                        target: healedCards
                    }))
                };
            }
        });
    }
}
