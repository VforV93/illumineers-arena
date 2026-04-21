import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \No Capes!\ When you play this character, you may return chosen item with cost 2 or less to its player's hand. If you do, its player draws a card. \Making Supers Fabulous\ Whenever this character quests, your Super characters get +1 {L} this turn.

export default class EdnaModeFashionDesigner extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '54_WIL',
            internalName: 'edna mode_fashion designer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[No Capes!] When you play this character, you may return chosen item with cost 2 or less to its player\'s hand. If you do, its player draws a card.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Its player draws a card.',
                thenCondition: () => ifYouDoContext.target != null,
                immediateEffect: AbilityHelper.immediateEffects.draw({
                    target: ifYouDoContext.target?.controller,
                    amount: 1,
                }),
            }),
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[Making Supers Fabulous] Whenever this character quests, your Super characters get +1 <LORE> this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters({
                    condition: (card) => card.hasSomeSubtype(Subtype.Super),
                }),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 0,
                    willpower: 0,
                    lore: 1,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
