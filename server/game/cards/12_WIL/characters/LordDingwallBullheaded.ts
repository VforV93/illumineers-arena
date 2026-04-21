import AbilityHelper from '../../../AbilityHelper';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Fightin' Talk\ This character may enter play exerted to give chosen character <Challenger> +3 this turn. (They get +3 {S} while challenging.)
// flavor_text: "Ach, look at the size o' that flower! Let's clear that beastie out before it causes any trouble."

export default class LordDingwallBullheaded extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '186_WIL',
            internalName: 'lord dingwall_bullheaded',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, { ...properties, mayEnterExerted: true });
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Fightin\' Talk] This character may enter play exerted to give chosen character Challenger +3 this turn.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.source.exerted === true,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 3 }),
                    }),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
        });
    }
}
