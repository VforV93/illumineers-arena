import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Time to Move\ When you play this character, you may put 2 character cards from your discard on the bottom of your deck to give this character <Rush> this turn. (They can challenge the turn they're played.)

export default class RollerBobSidSToy extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '113_WIL',
            internalName: 'roller bob_sid\'s toy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Time to Move] When you play this character, you may put 2 character cards from your discard on the bottom of your deck to give this character Rush this turn.',
            targetResolver: {
                mode: TargetMode.Exactly,
                numCards: 2,
                canChooseNoCards: true,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
            },
            ifYouDo: () => ({
                title: 'This character gains Rush this turn.',
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Rush }),
                }),
            }),
        });
    }
}
