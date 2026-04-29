import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: <Shift> 2 {I} (You may pay 2 {I} to play this on top of one of your characters named Zipper.) \Buzzing Enthusiasm\ Whenever this character quests, you may add his {W} to another chosen character's {S} this turn.

export default class ZipperBigHelper extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '150_WIL',
            internalName: 'zipper_big helper',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Buzzing Enthusiasm] Whenever this character quests, you may add his <WILLPOWER> to another chosen character\'s <STRENGTH> this turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: context.source.getWillpower(),
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    }),
                })),
            },
        });
    }
}
