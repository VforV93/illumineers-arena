import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 4 or more can to sing this song for free.) Your Inventor characters gain Resist +6 this turn. Then, put this card into your inkwell facedown and exerted. (Damage dealt to them is reduced by 6.)

export default class WeCouldBeImmortals extends SongCard {
    protected override getImplementationId () {
        return {
            id: '162_AZS',
            internalName: 'we could be immortals',
        };
    }

    public override setupCardAbilities (registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Your Inventor characters gain Resist +6 this turn. Then, put this card into your inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((ctx) => ({
                target: ctx.player.getPlayCharacters({
                    condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Inventor)
                }),
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 6 })
            })),
            then: {
                title: 'Put this card into your inkwell facedown and exerted.',
                immediateEffect: AbilityHelper.immediateEffects.inkCard((ctx) => ({ target: ctx.source }))
            }
        });
    }
}
