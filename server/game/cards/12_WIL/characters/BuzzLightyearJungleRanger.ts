import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BuzzLightyearJungleRanger extends CharacterCard {
    protected override getImplementationId () {
        return { id: '241_WIL', internalName: 'buzz lightyear_jungle ranger' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Take Charge] When you play this character, you may return an action card with cost 7 or less from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true, cardTypeFilter: CardType.Action, controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard, cardCondition: (card) => card.hasCost() && card.cost <= 7,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
        registrar.addTriggeredAbility({
            title: '[Advanced Training] Whenever you play an action, chosen character gets +1 <LORE> this turn.',
            when: { onCardPlayed: (event, context) => event.card.isAction() && event.player === context.source.owner },
            targetResolver: {
                cardTypeFilter: CardType.Character, controller: WildcardRelativePlayer.Any, zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
                }),
            },
        });
    }
}
