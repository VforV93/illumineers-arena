import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, KeywordName, ZoneName, WildcardRelativePlayer } from '../../../core/Constants';


export default class ArthurKingVictorious extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '194_SSK',
            internalName: 'arthur_king victorious',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[KNIGHTED BY THE KING] When you play this character, chosen character gains Challenger +2 and Resist +2 and can challenge ready characters this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: [
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
                        AbilityHelper.ongoingEffects.canAttackReadyCharacters()
                    ]
                }))
            }
        });
    }
}
