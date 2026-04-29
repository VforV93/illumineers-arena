import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Dauntless\ When you play this character, chosen character gains <Alert> this turn. (They can challenge as if they had Evasive.)

export default class AngusMightyHorse extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '174_WIL',
            internalName: 'angus_mighty horse',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Dauntless] When you play this character, chosen character gains Alert this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Alert }),
                })),
            },
        });
    }
}
