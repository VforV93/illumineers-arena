import AbilityHelper from '../../../AbilityHelper';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Tough It Out\ This character may enter play exerted to give chosen character <Resist> +2 until the start of your next turn. (Damage dealt to them is reduced by 2.)
// flavor_text: "Clan Macintosh fears no flower, vine, or tree. We dinnae mess with shrubs, though."

export default class LordMacintoshWiryAndHighStrung extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '181_WIL',
            internalName: 'lord macintosh_wiry and high-strung',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, { ...properties, mayEnterExerted: true });
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Tough It Out] This character may enter play exerted to give chosen character Resist +2 until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.source.exerted === true,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                        target: context.target,
                        targetPlayer: context.player,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
                    })),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
        });
    }
}
